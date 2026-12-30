import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Instagram,
  MessageCircle,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import { EASE_CINEMATIC, Magnetic, MaskedReveal } from './MotionPrimitives';

interface ContactSceneProps {
  prefilledTopic: string | null;
}

export function ContactScene({ prefilledTopic }: ContactSceneProps) {
  const { profile, socialLinks } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefilledTopic) {
      setFormOpen(true);
      setSubmitted(false);
      setMessage(
        `Hi ${profile.wordmark}, I really liked your work on ${prefilledTopic} and would love to discuss a similar project.`
      );
    }
  }, [prefilledTopic, profile.wordmark]);

  const whatsappUrl = `https://wa.me/${profile.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    message.trim() || profile.whatsappPrefill
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email, and a short note about your project.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-[#9FB2D9]/14 pt-28 pb-12 md:pt-36 md:pb-14"
    >
      {/* Subtle closing ambient illumination (static on mobile, gently breathing on desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[36rem] bg-[radial-gradient(ellipse_65%_55%_at_25%_90%,rgba(232,144,10,0.16),transparent_65%),radial-gradient(ellipse_60%_50%_at_80%_80%,rgba(110,155,224,0.16),transparent_65%)] md:hidden"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none hidden md:block absolute inset-x-0 bottom-0 h-[36rem] bg-[radial-gradient(ellipse_65%_55%_at_25%_90%,rgba(232,144,10,0.16),transparent_65%),radial-gradient(ellipse_60%_50%_at_80%_80%,rgba(110,155,224,0.16),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 md:px-10">
        {/* Dramatic closing CTA */}
        <div className="max-w-4xl">
          <motion.p
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
            className="text-sm font-medium tracking-wide text-[#6E9BE0]"
          >
            Start a Conversation
          </motion.p>

          <h2 className="font-display mt-5 text-[clamp(2.6rem,6.8vw,5.9rem)] font-extrabold leading-[0.97] tracking-[-0.04em] text-[#F8F6F2]">
            <MaskedReveal delay={0.04}>Got</MaskedReveal>{' '}
            <MaskedReveal delay={0.09}>a</MaskedReveal>{' '}
            <MaskedReveal delay={0.14}>project?</MaskedReveal>{' '}
            <MaskedReveal delay={0.2}>Let&apos;s</MaskedReveal>{' '}
            <MaskedReveal delay={0.25}>build</MaskedReveal>{' '}
            <MaskedReveal delay={0.3}>it</MaskedReveal>{' '}
            <span className="relative inline-block text-[#E8900A]">
              <MaskedReveal delay={0.36}>together.</MaskedReveal>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.85, delay: 0.55, ease: EASE_CINEMATIC }}
                className="absolute inset-x-0 -bottom-1 h-[3px] origin-left rounded-full bg-gradient-to-r from-[#E8900A] to-[#6E9BE0]"
              />
            </span>
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.72, delay: 0.25, ease: EASE_CINEMATIC }}
            className="mt-8 max-w-xl text-base leading-relaxed text-[#9FB2D9] sm:text-lg"
          >
            I&apos;m currently taking on select freelance projects — product
            design, interactive websites, and mobile interfaces. Share what
            you&apos;re building and I&apos;ll get back within a day.
          </motion.p>

          {/* Magnetic tactile action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.7, delay: 0.35, ease: EASE_CINEMATIC }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Magnetic strength={0.2}>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-tactile inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-7 py-4 text-sm font-semibold sm:text-base"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp (Nivanto)</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Magnetic>

            <Magnetic strength={0.18}>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-secondary-tactile inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-6 py-4 text-sm font-semibold sm:text-base"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#E8900A]" aria-hidden="true" />
                    <span>Email copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#6E9BE0]" aria-hidden="true" />
                    <span>{profile.email}</span>
                  </>
                )}
              </button>
            </Magnetic>

            <button
              type="button"
              onClick={() => {
                setFormOpen((prev) => !prev);
                setSubmitted(false);
              }}
              aria-expanded={formOpen}
              className="nav-link-underline ml-1 cursor-pointer whitespace-nowrap px-2 py-2 text-sm font-medium text-[#F8F6F2] transition-colors hover:text-[#6E9BE0]"
            >
              {formOpen ? 'Hide brief form' : 'Write a quick brief'}
            </button>
          </motion.div>

          {/* Direct Instagram links right in the main Contact section */}
          {(() => {
            const instaLinks = socialLinks.filter((link) =>
              link.href.toLowerCase().includes('instagram.com')
            );
            if (!instaLinks.length) return null;
            return (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.65, delay: 0.42, ease: EASE_CINEMATIC }}
                className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3"
              >
                {instaLinks.map((link) => {
                  const handle = link.href
                    .replace(/\/+$/, '')
                    .split('/')
                    .pop();
                  return (
                    <a
                      key={link.id || link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group nav-link-underline inline-flex items-center gap-2 text-sm font-medium text-[#9FB2D9] transition-colors hover:text-[#F8F6F2]"
                    >
                      <Instagram
                        className="h-4 w-4 text-[#E8900A] transition-transform duration-300 group-hover:scale-110"
                        aria-hidden="true"
                      />
                      <span>{link.label}</span>
                      {handle && (
                        <span className="text-xs text-[#6E9BE0]">@{handle}</span>
                      )}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </a>
                  );
                })}
              </motion.div>
            );
          })()}
        </div>

        {/* Expandable glassmorphic quick brief form */}
        <AnimatePresence initial={false}>
          {formOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
              className="glass-panel mt-10 max-w-2xl rounded-3xl p-6 sm:p-8"
            >
              {submitted ? (
                <div className="space-y-4 py-2">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8900A]/18 text-[#E8900A]">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[#F8F6F2]">
                    Brief ready to send, {name.trim()}.
                  </h3>
                  <p className="text-sm leading-relaxed text-[#9FB2D9]">
                    Thanks for reaching out. You can also send this note straight
                    to my WhatsApp or email client so nothing gets missed.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary-tactile inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                    >
                      <span>Continue on WhatsApp</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a
                      href={`mailto:${profile.email}?subject=${encodeURIComponent(
                        `Project inquiry from ${name.trim()}`
                      )}&body=${encodeURIComponent(message.trim())}`}
                      className="btn-secondary-tactile inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                    >
                      <span>Open in email</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#9FB2D9]"
                      >
                        Your name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Maya Rahman"
                        className="mt-2 w-full rounded-xl border border-[#9FB2D9]/20 bg-[#1C2440]/80 px-4 py-3 text-sm text-[#F8F6F2] placeholder:text-[#9FB2D9]/45 focus:border-[#E8900A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#9FB2D9]"
                      >
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="maya@company.com"
                        className="mt-2 w-full rounded-xl border border-[#9FB2D9]/20 bg-[#1C2440]/80 px-4 py-3 text-sm text-[#F8F6F2] placeholder:text-[#9FB2D9]/45 focus:border-[#E8900A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#9FB2D9]"
                    >
                      Tell me about your project
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Scope, timeline, and what success looks like..."
                      className="mt-2 w-full resize-none rounded-xl border border-[#9FB2D9]/20 bg-[#1C2440]/80 px-4 py-3 text-sm text-[#F8F6F2] placeholder:text-[#9FB2D9]/45 focus:border-[#E8900A] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#E8900A]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn-primary-tactile inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Prepare brief</span>
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimal 3-column editorial footer with staggered reveals */}
        <div className="mt-24 grid grid-cols-1 gap-10 border-t border-[#9FB2D9]/14 pt-12 sm:grid-cols-3">
          {[
            {
              heading: 'Explore',
              content: (
                <ul className="mt-4 space-y-2.5 text-sm text-[#F8F6F2]">
                  <li>
                    <a href="#top" className="nav-link-underline">
                      Home
                    </a>
                  </li>
                  <li>
                    <a href="#about" className="nav-link-underline">
                      About &amp; Approach
                    </a>
                  </li>
                  <li>
                    <a href="#work" className="nav-link-underline">
                      Selected Work
                    </a>
                  </li>
                  <li>
                    <a href="#journey" className="nav-link-underline">
                      Journey
                    </a>
                  </li>
                </ul>
              ),
            },
            {
              heading: 'Connect',
              content: (
                <ul className="mt-4 space-y-2.5 text-sm text-[#F8F6F2]">
                  {socialLinks.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nav-link-underline inline-flex items-center gap-1"
                      >
                        <span>{link.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ),
            },
            {
              heading: 'Direct',
              content: (
                <div className="mt-4 space-y-2.5 text-sm text-[#F8F6F2]">
                  <p>{profile.location}</p>
                  <p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="nav-link-underline text-[#9FB2D9] hover:text-[#F8F6F2]"
                    >
                      {profile.email}
                    </a>
                  </p>
                  <p>
                    <a
                      href={profile.nivantoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nav-link-underline text-[#6E9BE0] hover:text-[#F8F6F2]"
                    >
                      {profile.nivantoUrl.replace(/^https?:\/\//, '')}
                    </a>
                  </p>
                  <p className="tabular-nums text-[#9FB2D9]">
                    WhatsApp: {profile.whatsappDisplay}
                  </p>
                </div>
              ),
            },
          ].map((col, idx) => (
            <motion.div
              key={col.heading}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.08,
                ease: EASE_CINEMATIC,
              }}
            >
              <p className="text-xs font-medium text-[#9FB2D9]">{col.heading}</p>
              {col.content}
            </motion.div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#9FB2D9]/10 pt-6 text-xs text-[#9FB2D9]">
          <p>
            © {profile.copyrightYear} {profile.fullName}. All
            rights reserved.
          </p>
          <p>Designed &amp; built with care.</p>
        </div>
      </div>
    </footer>
  );
}
