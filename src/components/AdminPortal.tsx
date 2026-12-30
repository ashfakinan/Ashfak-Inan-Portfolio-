import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Database,
  KeyRound,
  LogOut,
  MailCheck,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import type { ProjectScreen } from '../data/portfolio';
import {
  ADMIN_ROUTE_SLUG,
  ADMIN_VERIFIED_EMAIL,
  auth,
  googleProvider,
} from '../lib/firebase';
import {
  removeCapability,
  removeExperience,
  removeProject,
  removeSocialLink,
  sanitizeId,
  saveCapability,
  saveExperience,
  saveProfile,
  saveProject,
  saveSocialLink,
  seedDefaultPortfolioToFirestore,
  type ProfileData,
  type StoredCapability,
  type StoredExperience,
  type StoredProject,
  type StoredSocialLink,
} from '../lib/portfolioService';
import { EASE_CINEMATIC } from './MotionPrimitives';

type AdminTab = 'profile' | 'projects' | 'capabilities' | 'journey' | 'social';

const SCREEN_VARIANTS: Array<{ value: ProjectScreen['variant']; label: string }> = [
  { value: 'baayan-pipeline', label: 'Automation Pipeline Flow' },
  { value: 'baayan-card', label: 'Generated Card Preview' },
  { value: 'titan-workout', label: 'AI Workout Plan' },
  { value: 'titan-calories', label: 'AI Calorie Tracker' },
  { value: 'porikha-mcq', label: 'Interactive MCQ Card' },
  { value: 'porikha-weakness', label: 'Weakness Tracker Bars' },
  { value: 'store-shop', label: 'Storefront Grid' },
  { value: 'store-admin', label: 'Owner Inventory Manager' },
  { value: 'edtech-portal', label: 'Student Login Portal' },
  { value: 'edtech-routine', label: 'Class Routine Schedule' },
  { value: 'gym-plans', label: 'Membership Pricing Tiers' },
  { value: 'gym-booking', label: 'Trainer Booking Slots' },
];

interface AdminStatus {
  passwordConfigured: boolean;
  envPasswordActive: boolean;
  emailConfigured: boolean;
  adminRouteEmail: string;
  otpDestinationHint: string;
}

interface AdminPortalProps {
  onExit: () => void;
}

export function AdminPortal({ onExit }: AdminPortalProps) {
  const {
    profile,
    projects,
    capabilities,
    experience,
    socialLinks,
    hasCloudData,
    firebaseUser,
  } = usePortfolio();

  // Server auth state (token kept strictly in React memory — never localStorage)
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [step, setStep] = useState<'setup' | 'password' | 'otp' | 'dashboard'>('password');
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [otpHint, setOtpHint] = useState<string>('a••••@gmail.com');

  // Auth form fields
  const [password, setPassword] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Draft editors
  const [profileDraft, setProfileDraft] = useState<ProfileData>(profile);
  const [rolesText, setRolesText] = useState(profile.roles.join('\n'));
  const [paragraphsText, setParagraphsText] = useState(profile.aboutParagraphs.join('\n\n'));
  const [statsText, setStatsText] = useState(
    profile.aboutStats.map((s) => `${s.value} | ${s.label}`).join('\n')
  );

  const [editingProject, setEditingProject] = useState<StoredProject | null>(null);
  const [deliverablesText, setDeliverablesText] = useState('');
  const [stackText, setStackText] = useState('');
  const [metricsText, setMetricsText] = useState('');

  const [editingCap, setEditingCap] = useState<StoredCapability | null>(null);
  const [editingExp, setEditingExp] = useState<StoredExperience | null>(null);
  const [expFocusText, setExpFocusText] = useState('');
  const [editingLink, setEditingLink] = useState<StoredSocialLink | null>(null);

  useEffect(() => {
    setProfileDraft(profile);
    setRolesText(profile.roles.join('\n'));
    setParagraphsText(profile.aboutParagraphs.join('\n\n'));
    setStatsText(profile.aboutStats.map((s) => `${s.value} | ${s.label}`).join('\n'));
  }, [profile]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: AdminStatus) => {
        if (!active) return;
        setStatus(data);
        setOtpHint(data.otpDestinationHint || 'a••••@gmail.com');
        if (!data.passwordConfigured) {
          setStep('setup');
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Could not reach the backend auth server. Make sure server.ts is running.');
      });
    return () => {
      active = false;
    };
  }, []);

  const flash = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const isFirestoreAdmin =
    Boolean(firebaseUser) &&
    firebaseUser?.email?.toLowerCase() === ADMIN_VERIFIED_EMAIL &&
    firebaseUser?.emailVerified === true;

  const handleSetupPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (setupPassword.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (setupPassword !== setupConfirm) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/setup-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: ADMIN_ROUTE_SLUG, password: setupPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not configure password.');
        return;
      }
      setStatus((prev) => (prev ? { ...prev, passwordConfigured: true } : prev));
      setPassword(setupPassword);
      setSetupPassword('');
      setSetupConfirm('');
      setAuthNotice('Admin password claimed. Enter it below to request your email OTP.');
      setStep('password');
    } catch {
      setAuthError('Network error while saving admin password.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login-step1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: ADMIN_ROUTE_SLUG, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.needsSetup) setStep('setup');
        setAuthError(data.error || 'Password verification failed.');
        return;
      }
      setChallengeId(data.challengeId);
      setOtpHint(data.destinationHint || otpHint);
      setOtpCode('');
      setAuthNotice(`A real 6-digit code was emailed to ${data.destinationHint}. It expires in 5 minutes.`);
      setStep('otp');
    } catch {
      setAuthError('Network error reaching the authentication server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp: otpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid verification code.');
        return;
      }
      setSessionToken(data.token);
      setChallengeId(null);
      setPassword('');
      setOtpCode('');
      setStep('dashboard');
    } catch {
      setAuthError('Network error while verifying the code.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleConnectGoogleAdmin = async () => {
    setFeedback(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.email?.toLowerCase() !== ADMIN_VERIFIED_EMAIL || !cred.user.emailVerified) {
        await signOut(auth);
        flash('err', `Please sign in with your verified ${ADMIN_VERIFIED_EMAIL} Google account.`);
        return;
      }
      flash('ok', 'Verified Google account connected. All edits now sync live.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Google sign-in was cancelled.');
    }
  };

  const handleLogout = async () => {
    if (sessionToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sessionToken}` },
      }).catch(() => {});
    }
    if (firebaseUser) {
      await signOut(auth).catch(() => {});
    }
    setSessionToken(null);
    setChallengeId(null);
    setPassword('');
    setOtpCode('');
    setStep('password');
    onExit();
  };

  const handleSeedDefaults = async () => {
    setBusy(true);
    try {
      await seedDefaultPortfolioToFirestore();
      flash('ok', 'All portfolio sections initialized in Firestore.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to initialize database.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const next: ProfileData = {
        ...profileDraft,
        roles: rolesText.split('\n').map((s) => s.trim()).filter(Boolean),
        aboutParagraphs: paragraphsText
          .split(/\n{2,}/)
          .map((s) => s.trim())
          .filter(Boolean),
        aboutStats: statsText
          .split('\n')
          .map((line) => {
            const [value, ...rest] = line.split('|');
            return { value: (value || '').trim(), label: rest.join('|').trim() };
          })
          .filter((item) => item.value && item.label),
      };
      await saveProfile(next);
      flash('ok', 'Profile & Hero saved live.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setBusy(false);
    }
  };

  const startNewProject = () => {
    const nextNum = String(projects.length + 1).padStart(2, '0');
    const draft: StoredProject = {
      id: `project-${Date.now()}`,
      order: projects.length,
      index: nextNum,
      title: 'New Project',
      doorLabel: 'New',
      discipline: 'Web App',
      year: '2026',
      role: 'Designer & Developer',
      client: 'Client Name',
      tagline: 'Short tagline describing the outcome.',
      doorSummary: 'Concise preview shown when hovering this door.',
      accent: projects.length % 2 === 0 ? 'amber' : 'blue',
      problem: 'What challenge needed solving?',
      built: 'What did you design, automate, or engineer?',
      result: 'What is the live outcome?',
      deliverables: ['Core deliverable'],
      stack: ['React', 'TypeScript'],
      metrics: [{ value: 'Live', label: 'Current status' }],
      liveUrl: '',
      liveLabel: 'Visit live site',
      screens: [
        {
          id: `screen-${Date.now()}`,
          eyebrow: 'Overview',
          title: 'Key feature highlight',
          description: 'Explain what this part of the product accomplishes.',
          variant: 'titan-workout',
          highlights: ['Highlight one', 'Highlight two'],
        },
      ],
    };
    setEditingProject(draft);
    setDeliverablesText(draft.deliverables.join('\n'));
    setStackText(draft.stack.join(', '));
    setMetricsText(draft.metrics.map((m) => `${m.value} | ${m.label}`).join('\n'));
  };

  const openProjectEditor = (project: StoredProject) => {
    setEditingProject({ ...project });
    setDeliverablesText(project.deliverables.join('\n'));
    setStackText(project.stack.join(', '));
    setMetricsText(project.metrics.map((m) => `${m.value} | ${m.label}`).join('\n'));
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setBusy(true);
    try {
      const updated: StoredProject = {
        ...editingProject,
        id: sanitizeId(editingProject.id || editingProject.title, 'project'),
        deliverables: deliverablesText.split('\n').map((s) => s.trim()).filter(Boolean),
        stack: stackText.split(',').map((s) => s.trim()).filter(Boolean),
        metrics: metricsText
          .split('\n')
          .map((line) => {
            const [value, ...rest] = line.split('|');
            return { value: (value || '').trim(), label: rest.join('|').trim() };
          })
          .filter((m) => m.value && m.label),
      };
      await saveProject(updated);
      setEditingProject(null);
      flash('ok', `${updated.title} saved and synced live.`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setBusy(false);
    }
  };

  const handleMoveProject = async (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    setBusy(true);
    try {
      const a = { ...projects[idx], order: targetIdx, index: String(targetIdx + 1).padStart(2, '0') };
      const b = { ...projects[targetIdx], order: idx, index: String(idx + 1).padStart(2, '0') };
      await Promise.all([saveProject(a), saveProject(b)]);
      flash('ok', 'Project order updated.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not reorder projects.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (project: StoredProject) => {
    setBusy(true);
    try {
      await removeProject(project.id);
      if (editingProject?.id === project.id) setEditingProject(null);
      flash('ok', `Deleted ${project.title}.`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not delete project.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCap) return;
    setBusy(true);
    try {
      await saveCapability(editingCap);
      setEditingCap(null);
      flash('ok', 'Capability saved live.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not save capability.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp) return;
    setBusy(true);
    try {
      await saveExperience({
        ...editingExp,
        focus: expFocusText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setEditingExp(null);
      flash('ok', 'Timeline entry saved live.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not save entry.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;
    setBusy(true);
    try {
      await saveSocialLink(editingLink);
      setEditingLink(null);
      flash('ok', 'Social link saved live.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not save link.');
    } finally {
      setBusy(false);
    }
  };

  // Auth gate screens (setup, password, OTP)
  if (step !== 'dashboard' || !sessionToken) {
    return (
      <div className="relative flex min-h-screen items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
          className="glass-panel w-full max-w-md rounded-3xl p-7 sm:p-9"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[#E8900A]">
              {step === 'otp' ? (
                <MailCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              )}
              <span className="text-xs font-semibold tracking-wide">
                Admin Access
              </span>
            </div>

            <button
              type="button"
              onClick={onExit}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#9FB2D9] transition-colors hover:text-[#F8F6F2]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Portfolio</span>
            </button>
          </div>

          <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-[#F8F6F2]">
            {step === 'setup'
              ? 'Set Admin Password'
              : step === 'otp'
                ? 'Enter Email OTP'
                : 'Welcome Back'}
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-[#9FB2D9]">
            {step === 'setup'
              ? 'First-time setup: choose your admin password (or set ADMIN_PASSWORD in Settings → Secrets).'
              : step === 'otp'
                ? `We sent a real single-use 6-digit code to ${otpHint}.`
                : `Route verified for ${ADMIN_ROUTE_SLUG}. Enter your password to receive a real email OTP.`}
          </p>

          {status && !status.emailConfigured && step !== 'otp' && (
            <div className="mt-5 rounded-2xl border border-[#E8900A]/35 bg-[#E8900A]/10 p-4 text-xs leading-relaxed text-[#F8F6F2]">
              <p className="font-semibold text-[#E8900A]">
                Email OTP provider not configured yet
              </p>
              <p className="mt-1 text-[#9FB2D9]">
                No test OTP is enabled. Add <span className="text-[#F8F6F2]">RESEND_API_KEY</span> +{' '}
                <span className="text-[#F8F6F2]">EMAIL_FROM</span> (or{' '}
                <span className="text-[#F8F6F2]">SMTP_HOST</span>,{' '}
                <span className="text-[#F8F6F2]">SMTP_USER</span>,{' '}
                <span className="text-[#F8F6F2]">SMTP_PASS</span>) in Settings → Secrets to receive real login codes at {otpHint}.
              </p>
            </div>
          )}

          {authNotice && (
            <p className="mt-5 rounded-xl bg-[#6E9BE0]/14 px-4 py-3 text-xs leading-relaxed text-[#F8F6F2]">
              {authNotice}
            </p>
          )}

          {authError && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-[#E8900A]/14 px-4 py-3 text-xs leading-relaxed text-[#F8F6F2] ring-1 ring-[#E8900A]/40"
            >
              {authError}
            </p>
          )}

          {step === 'setup' && (
            <form onSubmit={handleSetupPassword} className="mt-6 space-y-4">
              <div>
                <label htmlFor="setup-pass" className="block text-xs font-medium text-[#9FB2D9]">
                  New admin password
                </label>
                <input
                  id="setup-pass"
                  type="password"
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#9FB2D9]/22 bg-[#1C2440]/85 px-4 py-3 text-sm text-[#F8F6F2] focus:border-[#E8900A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="setup-confirm" className="block text-xs font-medium text-[#9FB2D9]">
                  Confirm password
                </label>
                <input
                  id="setup-confirm"
                  type="password"
                  value={setupConfirm}
                  onChange={(e) => setSetupConfirm(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#9FB2D9]/22 bg-[#1C2440]/85 px-4 py-3 text-sm text-[#F8F6F2] focus:border-[#E8900A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="btn-primary-tactile w-full cursor-pointer rounded-xl px-6 py-3.5 text-sm font-semibold disabled:opacity-60"
              >
                {authBusy ? 'Saving…' : 'Claim admin password'}
              </button>
            </form>
          )}

          {step === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-medium text-[#9FB2D9]">
                  Password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="mt-1.5 w-full rounded-xl border border-[#9FB2D9]/22 bg-[#1C2440]/85 px-4 py-3 text-sm text-[#F8F6F2] placeholder:text-[#9FB2D9]/45 focus:border-[#E8900A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="btn-primary-tactile w-full cursor-pointer rounded-xl px-6 py-3.5 text-sm font-semibold disabled:opacity-60"
              >
                {authBusy ? 'Verifying & sending OTP…' : 'Continue & send email OTP'}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleOtpSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-otp" className="block text-xs font-medium text-[#9FB2D9]">
                  6-digit verification code
                </label>
                <input
                  id="admin-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  placeholder="000000"
                  className="font-display tabular-nums mt-1.5 w-full rounded-xl border border-[#9FB2D9]/22 bg-[#1C2440]/85 px-4 py-3.5 text-center text-2xl font-extrabold tracking-[0.4em] text-[#F8F6F2] placeholder:text-[#9FB2D9]/30 focus:border-[#E8900A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy || otpCode.length !== 6}
                className="btn-primary-tactile w-full cursor-pointer rounded-xl px-6 py-3.5 text-sm font-semibold disabled:opacity-60"
              >
                {authBusy ? 'Verifying code…' : 'Verify & enter admin panel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('password');
                  setOtpCode('');
                  setAuthError('');
                }}
                className="w-full cursor-pointer py-2 text-xs font-medium text-[#9FB2D9] transition-colors hover:text-[#F8F6F2]"
              >
                Back to password step
              </button>
            </form>
          )}
        </motion.div>
      </div>
    );
  }

  // Authenticated CMS Dashboard
  const inputCls =
    'mt-1.5 w-full rounded-xl border border-[#9FB2D9]/20 bg-[#1C2440]/80 px-3.5 py-2.5 text-sm text-[#F8F6F2] placeholder:text-[#9FB2D9]/40 focus:border-[#E8900A] focus:outline-none';
  const labelCls = 'block text-xs font-medium text-[#9FB2D9]';

  return (
    <div className="relative min-h-screen pb-24">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#9FB2D9]/14 bg-[#1C2440]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExit}
              className="btn-secondary-tactile inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>View live site</span>
            </button>
            <h1 className="font-display text-lg font-extrabold text-[#F8F6F2] sm:text-xl">
              Portfolio CMS
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {isFirestoreAdmin && (
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedDefaults}
                className="btn-secondary-tactile inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                <Database className="h-3.5 w-3.5 text-[#6E9BE0]" aria-hidden="true" />
                <span>{hasCloudData ? 'Reset defaults' : 'Initialize database'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#9FB2D9]/20 px-4 py-2 text-xs font-semibold text-[#9FB2D9] transition-colors hover:border-[#E8900A]/50 hover:text-[#F8F6F2]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1280px] px-5 pt-8 md:px-10">
        {/* Firestore Admin Google Verification Gate */}
        {!isFirestoreAdmin && (
          <div className="glass-panel mb-8 flex flex-col items-start justify-between gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8900A]/18 text-[#E8900A]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-[#F8F6F2]">
                  Connect your verified Google account to publish edits
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9FB2D9]">
                  Database security rules enforce writes exclusively from verified{' '}
                  <span className="text-[#F8F6F2]">{ADMIN_VERIFIED_EMAIL}</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleConnectGoogleAdmin}
              className="btn-primary-tactile shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Verify Google account
            </button>
          </div>
        )}

        {/* Toast feedback */}
        {feedback && (
          <div
            role="status"
            className={`mb-6 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium ${
              feedback.type === 'ok'
                ? 'bg-[#6E9BE0]/16 text-[#F8F6F2] ring-1 ring-[#6E9BE0]/40'
                : 'bg-[#E8900A]/16 text-[#F8F6F2] ring-1 ring-[#E8900A]/45'
            }`}
          >
            {feedback.type === 'ok' && <Check className="h-4 w-4 text-[#6E9BE0]" aria-hidden="true" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-[#232D52]/65 p-1.5">
          {(
            [
              { id: 'projects', label: `Projects (${projects.length})` },
              { id: 'profile', label: 'Profile & Hero' },
              { id: 'capabilities', label: `Capabilities (${capabilities.length})` },
              { id: 'journey', label: `Journey (${experience.length})` },
              { id: 'social', label: `Social Links (${socialLinks.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === tab.id
                  ? 'bg-[#E8900A] text-[#1C2440]'
                  : 'text-[#9FB2D9] hover:text-[#F8F6F2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab: Projects */}
        {activeTab === 'projects' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-[#F8F6F2]">
                  3D Door Projects
                </h2>
                <button
                  type="button"
                  onClick={startNewProject}
                  className="btn-primary-tactile inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add project</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {projects.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`glass-panel flex items-center justify-between gap-3 rounded-2xl p-4 transition-colors ${
                      editingProject?.id === p.id ? 'ring-1 ring-[#E8900A]' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openProjectEditor(p)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <p className="font-display truncate text-sm font-extrabold text-[#F8F6F2]">
                        {p.index} · {p.title}
                      </p>
                      <p className="truncate text-xs text-[#9FB2D9]">
                        {p.discipline} · {p.year}
                      </p>
                    </button>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0 || busy || !isFirestoreAdmin}
                        onClick={() => handleMoveProject(idx, -1)}
                        aria-label={`Move ${p.title} up`}
                        className="rounded-lg p-1.5 text-[#9FB2D9] hover:bg-[#1C2440] hover:text-[#F8F6F2] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === projects.length - 1 || busy || !isFirestoreAdmin}
                        onClick={() => handleMoveProject(idx, 1)}
                        aria-label={`Move ${p.title} down`}
                        className="rounded-lg p-1.5 text-[#9FB2D9] hover:bg-[#1C2440] hover:text-[#F8F6F2] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy || !isFirestoreAdmin}
                        onClick={() => handleDeleteProject(p)}
                        aria-label={`Delete ${p.title}`}
                        className="rounded-lg p-1.5 text-[#9FB2D9] hover:bg-[#1C2440] hover:text-[#E8900A] disabled:opacity-30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              {editingProject ? (
                <form
                  onSubmit={handleSaveProject}
                  className="glass-panel space-y-5 rounded-3xl p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[#9FB2D9]/14 pb-4">
                    <h3 className="font-display text-xl font-extrabold text-[#F8F6F2]">
                      Edit: {editingProject.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="cursor-pointer text-xs font-medium text-[#9FB2D9] hover:text-[#F8F6F2]"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={editingProject.title}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, title: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Door Nameplate Label</label>
                      <input
                        className={inputCls}
                        value={editingProject.doorLabel}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, doorLabel: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Discipline</label>
                      <input
                        className={inputCls}
                        value={editingProject.discipline}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, discipline: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Door #</label>
                        <input
                          className={inputCls}
                          value={editingProject.index}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, index: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Year</label>
                        <input
                          className={inputCls}
                          value={editingProject.year}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, year: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Role</label>
                      <input
                        className={inputCls}
                        value={editingProject.role}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, role: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Door Accent</label>
                      <select
                        className={inputCls}
                        value={editingProject.accent}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            accent: e.target.value === 'amber' ? 'amber' : 'blue',
                          })
                        }
                      >
                        <option value="amber">Amber (#E8900A)</option>
                        <option value="blue">Blue (#6E9BE0)</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Live URL (optional)</label>
                      <input
                        className={inputCls}
                        placeholder="https://..."
                        value={editingProject.liveUrl || ''}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, liveUrl: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Live Button / Note Label</label>
                      <input
                        className={inputCls}
                        placeholder="Visit live app"
                        value={editingProject.liveLabel || ''}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, liveLabel: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Tagline</label>
                    <input
                      className={inputCls}
                      value={editingProject.tagline}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, tagline: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Door Hover Summary</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={editingProject.doorSummary}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, doorSummary: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Problem</label>
                      <textarea
                        rows={4}
                        className={inputCls}
                        value={editingProject.problem}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, problem: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Built</label>
                      <textarea
                        rows={4}
                        className={inputCls}
                        value={editingProject.built}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, built: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Result</label>
                      <textarea
                        rows={4}
                        className={inputCls}
                        value={editingProject.result}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, result: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Deliverables (one per line)</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={deliverablesText}
                        onChange={(e) => setDeliverablesText(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Stack (comma separated)</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={stackText}
                        onChange={(e) => setStackText(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Highlights (Value | Label, one per line)</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={metricsText}
                      onChange={(e) => setMetricsText(e.target.value)}
                    />
                  </div>

                  {editingProject.screens[0] && (
                    <div>
                      <label className={labelCls}>Case Study Interactive Preview Style</label>
                      <select
                        className={inputCls}
                        value={editingProject.screens[0].variant}
                        onChange={(e) => {
                          const screens = [...editingProject.screens];
                          screens[0] = {
                            ...screens[0],
                            variant: e.target.value as ProjectScreen['variant'],
                          };
                          setEditingProject({ ...editingProject, screens });
                        }}
                      >
                        {SCREEN_VARIANTS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy || !isFirestoreAdmin}
                    className="btn-primary-tactile inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{busy ? 'Saving…' : 'Save project live'}</span>
                  </button>
                </form>
              ) : (
                <div className="glass-panel flex min-h-[280px] flex-col items-center justify-center rounded-3xl p-8 text-center">
                  <p className="font-display text-lg font-extrabold text-[#F8F6F2]">
                    Select a project to edit, or add a new door.
                  </p>
                  <p className="mt-2 max-w-sm text-sm text-[#9FB2D9]">
                    Every change you save updates your live portfolio doors and case study rooms immediately.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Profile & Hero */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="glass-panel mt-8 space-y-6 rounded-3xl p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={labelCls}>Navbar Wordmark</label>
                <input
                  className={inputCls}
                  value={profileDraft.wordmark}
                  onChange={(e) => setProfileDraft({ ...profileDraft, wordmark: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Full Name</label>
                <input
                  className={inputCls}
                  value={profileDraft.fullName}
                  onChange={(e) => setProfileDraft({ ...profileDraft, fullName: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Hero Greeting</label>
                <input
                  className={inputCls}
                  value={profileDraft.greeting}
                  onChange={(e) => setProfileDraft({ ...profileDraft, greeting: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Hero Kicker</label>
                <input
                  className={inputCls}
                  value={profileDraft.kicker}
                  onChange={(e) => setProfileDraft({ ...profileDraft, kicker: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Copyright Year</label>
                <input
                  className={inputCls}
                  value={profileDraft.copyrightYear}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, copyrightYear: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Hero Lead Copy</label>
              <textarea
                rows={3}
                className={inputCls}
                value={profileDraft.heroLead}
                onChange={(e) => setProfileDraft({ ...profileDraft, heroLead: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Rotating &ldquo;I make&rdquo; Card Items (one per line)</label>
                <textarea
                  rows={4}
                  className={inputCls}
                  value={rolesText}
                  onChange={(e) => setRolesText(e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>About Stats (Value | Label, one per line)</label>
                <textarea
                  rows={4}
                  className={inputCls}
                  value={statsText}
                  onChange={(e) => setStatsText(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={labelCls}>Location</label>
                <input
                  className={inputCls}
                  value={profileDraft.location}
                  onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Availability</label>
                <input
                  className={inputCls}
                  value={profileDraft.availability}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, availability: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Contact Email</label>
                <input
                  className={inputCls}
                  value={profileDraft.email}
                  onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>WhatsApp Number (digits only)</label>
                <input
                  className={inputCls}
                  value={profileDraft.whatsappNumber}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, whatsappNumber: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>WhatsApp Display</label>
                <input
                  className={inputCls}
                  value={profileDraft.whatsappDisplay}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, whatsappDisplay: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Nivanto Website URL</label>
                <input
                  className={inputCls}
                  value={profileDraft.nivantoUrl}
                  onChange={(e) => setProfileDraft({ ...profileDraft, nivantoUrl: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Hero Portrait URL (path or https://)</label>
              <input
                className={inputCls}
                value={profileDraft.portraitSrc}
                onChange={(e) => setProfileDraft({ ...profileDraft, portraitSrc: e.target.value })}
              />
            </div>

            <div>
              <label className={labelCls}>About Section Headline</label>
              <input
                className={inputCls}
                value={profileDraft.aboutHeadline}
                onChange={(e) => setProfileDraft({ ...profileDraft, aboutHeadline: e.target.value })}
              />
            </div>

            <div>
              <label className={labelCls}>About Paragraphs (separate with blank line)</label>
              <textarea
                rows={5}
                className={inputCls}
                value={paragraphsText}
                onChange={(e) => setParagraphsText(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={busy || !isFirestoreAdmin}
              className="btn-primary-tactile inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? 'Saving…' : 'Save profile & hero'}</span>
            </button>
          </form>
        )}

        {/* Tab: Capabilities */}
        {activeTab === 'capabilities' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-[#F8F6F2]">
                  Disciplines
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingCap({
                      id: `cap-${Date.now()}`,
                      order: capabilities.length,
                      index: String(capabilities.length + 1).padStart(2, '0'),
                      title: 'New Discipline',
                      summary: 'Brief description.',
                      deliverables: 'Key deliverables',
                    })
                  }
                  className="btn-primary-tactile inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              {capabilities.map((cap) => (
                <div
                  key={cap.id}
                  className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-4"
                >
                  <button
                    type="button"
                    onClick={() => setEditingCap({ ...cap })}
                    className="flex-1 cursor-pointer text-left"
                  >
                    <p className="font-display text-sm font-extrabold text-[#F8F6F2]">
                      {cap.index}. {cap.title}
                    </p>
                  </button>
                  <button
                    type="button"
                    disabled={busy || !isFirestoreAdmin}
                    aria-label={`Delete ${cap.title}`}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await removeCapability(cap.id);
                        if (editingCap?.id === cap.id) setEditingCap(null);
                        flash('ok', `Deleted ${cap.title}.`);
                      } catch (err) {
                        flash('err', err instanceof Error ? err.message : 'Could not delete discipline.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="rounded-lg p-1.5 text-[#9FB2D9] hover:text-[#E8900A] disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="lg:col-span-7">
              {editingCap && (
                <form onSubmit={handleSaveCap} className="glass-panel space-y-4 rounded-3xl p-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Index</label>
                      <input
                        className={inputCls}
                        value={editingCap.index}
                        onChange={(e) => setEditingCap({ ...editingCap, index: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={editingCap.title}
                        onChange={(e) => setEditingCap({ ...editingCap, title: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Summary</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={editingCap.summary}
                      onChange={(e) => setEditingCap({ ...editingCap, summary: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Deliverables</label>
                    <input
                      className={inputCls}
                      value={editingCap.deliverables}
                      onChange={(e) =>
                        setEditingCap({ ...editingCap, deliverables: e.target.value })
                      }
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy || !isFirestoreAdmin}
                    className="btn-primary-tactile inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save discipline</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Tab: Journey */}
        {activeTab === 'journey' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-[#F8F6F2]">
                  Timeline Entries
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const draft: StoredExperience = {
                      id: `exp-${Date.now()}`,
                      order: experience.length,
                      year: '2026',
                      period: '2026 — Present',
                      role: 'New Milestone',
                      organization: 'Nivanto',
                      location: 'Chattogram, Bangladesh',
                      summary: 'Describe what you built or led.',
                      focus: ['Design', 'Engineering'],
                    };
                    setEditingExp(draft);
                    setExpFocusText(draft.focus.join(', '));
                  }}
                  className="btn-primary-tactile inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              {experience.map((exp) => (
                <div
                  key={exp.id}
                  className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-4"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setEditingExp({ ...exp });
                      setExpFocusText(exp.focus.join(', '));
                    }}
                    className="flex-1 cursor-pointer text-left"
                  >
                    <p className="font-display text-sm font-extrabold text-[#F8F6F2]">
                      {exp.year} · {exp.role}
                    </p>
                    <p className="text-xs text-[#9FB2D9]">{exp.organization}</p>
                  </button>
                  <button
                    type="button"
                    disabled={busy || !isFirestoreAdmin}
                    aria-label={`Delete ${exp.year} milestone`}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await removeExperience(exp.id);
                        if (editingExp?.id === exp.id) setEditingExp(null);
                        flash('ok', `Deleted ${exp.year} milestone.`);
                      } catch (err) {
                        flash('err', err instanceof Error ? err.message : 'Could not delete milestone.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="rounded-lg p-1.5 text-[#9FB2D9] hover:text-[#E8900A] disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="lg:col-span-7">
              {editingExp && (
                <form onSubmit={handleSaveExp} className="glass-panel space-y-4 rounded-3xl p-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Year</label>
                      <input
                        className={inputCls}
                        value={editingExp.year}
                        onChange={(e) => setEditingExp({ ...editingExp, year: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Period</label>
                      <input
                        className={inputCls}
                        value={editingExp.period}
                        onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Role</label>
                      <input
                        className={inputCls}
                        value={editingExp.role}
                        onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Organization</label>
                      <input
                        className={inputCls}
                        value={editingExp.organization}
                        onChange={(e) =>
                          setEditingExp({ ...editingExp, organization: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Location</label>
                    <input
                      className={inputCls}
                      value={editingExp.location}
                      onChange={(e) => setEditingExp({ ...editingExp, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Summary</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={editingExp.summary}
                      onChange={(e) => setEditingExp({ ...editingExp, summary: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Focus tags (comma separated)</label>
                    <input
                      className={inputCls}
                      value={expFocusText}
                      onChange={(e) => setExpFocusText(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy || !isFirestoreAdmin}
                    className="btn-primary-tactile inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save milestone</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Tab: Social Links */}
        {activeTab === 'social' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-[#F8F6F2]">
                  Social &amp; Studio Links
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingLink({
                      id: `link-${Date.now()}`,
                      order: socialLinks.length,
                      label: 'New Link',
                      href: 'https://',
                    })
                  }
                  className="btn-primary-tactile inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              {socialLinks.map((link) => (
                <div
                  key={link.id}
                  className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-4"
                >
                  <button
                    type="button"
                    onClick={() => setEditingLink({ ...link })}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <p className="font-display text-sm font-extrabold text-[#F8F6F2]">
                      {link.label}
                    </p>
                    <p className="truncate text-xs text-[#9FB2D9]">{link.href}</p>
                  </button>
                  <button
                    type="button"
                    disabled={busy || !isFirestoreAdmin}
                    aria-label={`Delete ${link.label}`}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await removeSocialLink(link.id);
                        if (editingLink?.id === link.id) setEditingLink(null);
                        flash('ok', `Deleted ${link.label}.`);
                      } catch (err) {
                        flash('err', err instanceof Error ? err.message : 'Could not delete link.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="rounded-lg p-1.5 text-[#9FB2D9] hover:text-[#E8900A] disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="lg:col-span-7">
              {editingLink && (
                <form onSubmit={handleSaveLink} className="glass-panel space-y-4 rounded-3xl p-6">
                  <div>
                    <label className={labelCls}>Label</label>
                    <input
                      className={inputCls}
                      value={editingLink.label}
                      onChange={(e) => setEditingLink({ ...editingLink, label: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>URL</label>
                    <input
                      className={inputCls}
                      value={editingLink.href}
                      onChange={(e) => setEditingLink({ ...editingLink, href: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy || !isFirestoreAdmin}
                    className="btn-primary-tactile inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save link</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
