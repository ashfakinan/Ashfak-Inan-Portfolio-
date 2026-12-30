import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Non-secret route/destination defaults; override anytime via environment variables.
const ADMIN_ROUTE_EMAIL = (process.env.ADMIN_ROUTE_EMAIL || 'ashfakinan60@gmail.com').trim().toLowerCase();
const ADMIN_OTP_EMAIL = (process.env.ADMIN_OTP_EMAIL || 'ashfakinan26@gmail.com').trim().toLowerCase();

// Ephemeral signing secret fallback when SESSION_SECRET isn't configured.
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_MAX_ATTEMPTS = 5;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_MAX_HITS = 10;

interface SaltedHash {
  salt: string;
  hash: string;
}

interface OtpChallenge {
  salt: string;
  hash: string;
  expiresAt: number;
  attempts: number;
  createdAt: number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

// One-time claimed password hash (only usable when ADMIN_PASSWORD env var is unset)
let claimedPasswordHash: SaltedHash | null = null;
const otpChallenges = new Map<string, OtpChallenge>();
const activeSessions = new Map<string, { email: string; expiresAt: number }>();
const rateBuckets = new Map<string, RateBucket>();

function hashSecret(value: string, existingSalt?: string): SaltedHash {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(value, salt, 64).toString('hex');
  return { salt, hash };
}

function verifySecret(value: string, stored: SaltedHash): boolean {
  const candidate = crypto.scryptSync(value, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function getEnvPasswordHash(): SaltedHash | null {
  const raw = process.env.ADMIN_PASSWORD;
  if (!raw || raw.trim().length === 0) return null;
  return hashSecret(raw, 'env-admin-password-salt-v1');
}

function getActivePasswordHash(): SaltedHash | null {
  return getEnvPasswordHash() || claimedPasswordHash;
}

function isEmailProviderConfigured(): boolean {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
  return hasResend || hasSmtp;
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_HITS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function signSessionToken(sessionId: string): string {
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(sessionId)
    .digest('hex');
  return `${sessionId}.${sig}`;
}

function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [sessionId, sig] = parts;
  if (!sessionId || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(sessionId)
    .digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  const session = activeSessions.get(sessionId);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(sessionId);
    return null;
  }
  return sessionId;
}

function extractBearer(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

function pruneExpired() {
  const now = Date.now();
  for (const [id, ch] of otpChallenges.entries()) {
    if (now > ch.expiresAt) otpChallenges.delete(id);
  }
  for (const [id, sess] of activeSessions.entries()) {
    if (now > sess.expiresAt) activeSessions.delete(id);
  }
  for (const [key, bucket] of rateBuckets.entries()) {
    if (now > bucket.resetAt) rateBuckets.delete(key);
  }
}

async function sendRealOtpEmail(toEmail: string, otpCode: string): Promise<void> {
  const subject = 'Your Portfolio Admin One-Time Code';
  const textBody = [
    'Your one-time verification code to enter the portfolio admin panel is:',
    '',
    `    ${otpCode}`,
    '',
    'This code expires in 5 minutes and can only be used once.',
    'If you did not request this login, you can safely ignore this email.',
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#1C2440; color:#F8F6F2; padding:32px; border-radius:16px; max-width:480px;">
      <p style="color:#E8900A; font-size:13px; margin:0 0 8px 0; font-weight:600;">Portfolio Admin Verification</p>
      <h1 style="margin:0 0 16px 0; font-size:22px; color:#F8F6F2;">Your one-time login code</h1>
      <div style="background:#232D52; border:1px solid rgba(159,178,217,0.24); border-radius:12px; padding:20px; text-align:center; margin:20px 0;">
        <span style="font-size:32px; font-weight:800; letter-spacing:8px; color:#F8F6F2; font-family:monospace;">${otpCode}</span>
      </div>
      <p style="font-size:13px; color:#9FB2D9; margin:0; line-height:1.5;">
        This code expires in 5 minutes and can only be used once. If you did not try to sign in, you can safely ignore this message.
      </p>
    </div>
  `;

  // Priority 1: Resend API (works reliably on Vercel & Cloud Run)
  if (process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim()) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM.trim(),
        to: [toEmail],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Email provider rejected delivery (${res.status}). ${errText.slice(0, 160)}`);
    }
    return;
  }

  // Priority 2: SMTP via Nodemailer (e.g., Gmail App Password)
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST.trim(),
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER.trim(),
        pass: process.env.SMTP_PASS.trim(),
      },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER.trim(),
      to: toEmail,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return;
  }

  throw new Error('NO_EMAIL_PROVIDER');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Minimal safe headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Admin status endpoint (never leaks secret values or OTPs)
  app.get('/api/admin/status', (_req, res) => {
    pruneExpired();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      passwordConfigured: getActivePasswordHash() !== null,
      envPasswordActive: getEnvPasswordHash() !== null,
      emailConfigured: isEmailProviderConfigured(),
      adminRouteEmail: ADMIN_ROUTE_EMAIL,
      otpDestinationHint: ADMIN_OTP_EMAIL.replace(/(^.).+(@.*$)/, '$1••••$2'),
    });
  });

  // One-time first-run password setup (locked permanently once ADMIN_PASSWORD is set or claimed)
  app.post('/api/admin/setup-password', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (getEnvPasswordHash() !== null || claimedPasswordHash !== null) {
      res.status(403).json({ error: 'Admin password is already configured.' });
      return;
    }
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (email !== ADMIN_ROUTE_EMAIL) {
      res.status(403).json({ error: 'Invalid admin route email.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose a password between 8 and 128 characters.' });
      return;
    }
    claimedPasswordHash = hashSecret(password);
    res.json({ ok: true });
  });

  // Step 1: Verify route email + password, then send a real 6-digit OTP email (NO test OTP)
  app.post('/api/admin/login-step1', async (req, res) => {
    pruneExpired();
    res.setHeader('Cache-Control', 'no-store');

    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`step1:${ip}`)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes and try again.' });
      return;
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (email !== ADMIN_ROUTE_EMAIL) {
      res.status(403).json({ error: 'Access denied for this route.' });
      return;
    }

    const storedHash = getActivePasswordHash();
    if (!storedHash) {
      res.status(412).json({
        error: 'Set your admin password first using the setup form or ADMIN_PASSWORD in Settings → Secrets.',
        needsSetup: true,
      });
      return;
    }

    if (!password || !verifySecret(password, storedHash)) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    if (!isEmailProviderConfigured()) {
      res.status(503).json({
        error:
          'Real email OTP delivery is not configured yet. Add RESEND_API_KEY and EMAIL_FROM (or SMTP_HOST, SMTP_USER, and SMTP_PASS) in Settings → Secrets to receive your login code at your email.',
        missingEmailProvider: true,
      });
      return;
    }

    // Generate cryptographically random 6-digit OTP (never logged, never returned)
    const otpCode = String(crypto.randomInt(100000, 1000000));
    const otpHashed = hashSecret(otpCode);
    const challengeId = crypto.randomBytes(24).toString('hex');

    try {
      await sendRealOtpEmail(ADMIN_OTP_EMAIL, otpCode);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send OTP email.';
      console.error('OTP email delivery failed:', msg);
      res.status(502).json({
        error: 'Could not deliver the verification email. Double-check your email provider credentials and sender address.',
      });
      return;
    }

    otpChallenges.set(challengeId, {
      salt: otpHashed.salt,
      hash: otpHashed.hash,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
      createdAt: Date.now(),
    });

    res.json({
      challengeId,
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      destinationHint: ADMIN_OTP_EMAIL.replace(/(^.).+(@.*$)/, '$1••••$2'),
    });
  });

  // Step 2: Verify real 6-digit email OTP (single-use, max 5 attempts)
  app.post('/api/admin/verify-otp', (req, res) => {
    pruneExpired();
    res.setHeader('Cache-Control', 'no-store');

    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`otp:${ip}`)) {
      res.status(429).json({ error: 'Too many verification attempts. Please wait and try again.' });
      return;
    }

    const challengeId = typeof req.body?.challengeId === 'string' ? req.body.challengeId.trim() : '';
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';

    if (!challengeId || !/^\d{6}$/.test(otp)) {
      res.status(400).json({ error: 'Enter the 6-digit code sent to your email.' });
      return;
    }

    const challenge = otpChallenges.get(challengeId);
    if (!challenge) {
      res.status(401).json({ error: 'This code expired or was already used. Request a new code.' });
      return;
    }

    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(challengeId);
      res.status(401).json({ error: 'This code expired. Request a new code.' });
      return;
    }

    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
      otpChallenges.delete(challengeId);
      res.status(429).json({ error: 'Too many incorrect codes. Sign in again to get a new code.' });
      return;
    }

    const ok = verifySecret(otp, { salt: challenge.salt, hash: challenge.hash });
    if (!ok) {
      challenge.attempts += 1;
      const remaining = Math.max(0, OTP_MAX_ATTEMPTS - challenge.attempts);
      if (remaining === 0) {
        otpChallenges.delete(challengeId);
      }
      res.status(401).json({
        error:
          remaining > 0
            ? `Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`
            : 'Too many incorrect codes. Sign in again for a fresh code.',
      });
      return;
    }

    // Consume challenge (single-use) and issue signed Bearer session token
    otpChallenges.delete(challengeId);
    const sessionId = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + SESSION_TTL_MS;
    activeSessions.set(sessionId, { email: ADMIN_OTP_EMAIL, expiresAt });

    res.json({
      token: signSessionToken(sessionId),
      expiresAt,
      adminEmail: ADMIN_OTP_EMAIL,
    });
  });

  // Session check endpoint
  app.get('/api/admin/session', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearer(req);
    const sessionId = token ? verifySessionToken(token) : null;
    if (!sessionId) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const session = activeSessions.get(sessionId);
    res.json({
      authenticated: true,
      adminEmail: session?.email || ADMIN_OTP_EMAIL,
      expiresAt: session?.expiresAt,
    });
  });

  // Logout endpoint
  app.post('/api/admin/logout', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearer(req);
    const sessionId = token ? verifySessionToken(token) : null;
    if (sessionId) {
      activeSessions.delete(sessionId);
    }
    res.json({ ok: true });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
