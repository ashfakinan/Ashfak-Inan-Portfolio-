import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import { TiltSurface } from './TiltSurface';
import { EASE_CINEMATIC, Magnetic, MaskedReveal } from './MotionPrimitives';

const RING_SLOTS = Array.from({ length: 10 }, (_, idx) => idx);

export function HeroScene() {
  const { profile } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothY = useSpring(cursorY, { stiffness: 120, damping: 24, mass: 0.6 });

  const spotlightBg = useMotionTemplate`radial-gradient(560px circle at ${smoothX}px ${smoothY}px, rgba(232, 144, 10, 0.14), rgba(110, 155, 224, 0.09) 38%, transparent 72%)`;

  // Continuous scroll-linked parallax inside the hero
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);
  const portraitY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)');
    const deskMq = window.matchMedia('(min-width: 1024px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setHasFinePointer(media.matches && !reduced.matches);
      setIsDesktop(deskMq.matches && !reduced.matches);
    };
    update();
    media.addEventListener('change', update);
    deskMq.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      deskMq.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  const rolesList = profile.roles.length
    ? profile.roles
    : ['Automation for faster repetitive processes'];
  const safeRoleIndex = roleIndex % rolesList.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % rolesList.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [rolesList.length]);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!hasFinePointer || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    cursorX.set(event.clientX - rect.left);
    cursorY.set(event.clientY - rect.top);
  };

  const greetingWords = profile.greeting.split(' ');

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-28 pb-10 md:pt-32 md:pb-12"
    >
      {/* Subtle cursor-reactive spotlight (desktop fine pointer only) */}
      {hasFinePointer && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBg }}
          className="pointer-events-none absolute inset-0 -z-0 transition-opacity duration-500"
        />
      )}

      {/* Main asymmetric split */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-6 py-8 md:px-10 lg:grid-cols-12 lg:gap-10 lg:py-6">
        {/* Left typographic anchor (7 cols) */}
        <motion.div
          style={isDesktop ? { y: copyY } : undefined}
          className="flex flex-col items-start lg:col-span-7 lg:will-change-transform"
        >
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.06, ease: EASE_CINEMATIC }}
            className="text-sm font-medium tracking-wide text-[#9FB2D9] md:text-base"
          >
            {profile.kicker}
          </motion.p>

          <h1 className="font-display mt-5 text-[clamp(3.15rem,7.8vw,6.85rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[#F8F6F2]">
            {greetingWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className={`mr-[0.22em] inline-block last:mr-0${idx === 2 ? ' text-[#E8900A]' : ''}`}
              >
                <MaskedReveal immediate delay={0.12 + idx * 0.09}>
                  {word}
                </MaskedReveal>
              </span>
            ))}
          </h1>

          {/* Signature flip-card display inspired by the reference reel */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE_CINEMATIC }}
            className="mt-5 flex w-full flex-wrap items-center gap-x-5 gap-y-4 sm:mt-6"
          >
            <span className="font-display shrink-0 text-[clamp(2rem,4.4vw,3.85rem)] font-extrabold leading-none tracking-[-0.03em] text-[#F8F6F2]/90">
              I make
            </span>

            <motion.button
              type="button"
              whileHover={{ rotate: 0, scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              onClick={() => setRoleIndex((prev) => (prev + 1) % rolesList.length)}
              aria-label="Cycle what I make"
              className="flip-stage group relative w-full max-w-[27.5rem] shrink-0 -rotate-2 cursor-pointer text-left will-change-transform"
            >
              {/* Spiral binder rings across top edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 inset-x-5 z-20 flex justify-between"
              >
                {RING_SLOTS.map((slot) => (
                  <span
                    key={slot}
                    className="h-5 w-1.5 rounded-full bg-gradient-to-b from-[#9FB2D9] via-[#F8F6F2] to-[#6E9BE0] shadow-sm"
                  />
                ))}
              </div>

              {/* Stacked card shadow depth */}
              <div
                aria-hidden="true"
                className="absolute inset-x-2 -bottom-2 h-full rounded-2xl bg-[#232D52] opacity-80 shadow-xl"
              />

              {/* Animated flip card face with fixed dimensions to prevent layout shift */}
              <div className="relative flex h-[6.5rem] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F8F6F2] px-6 py-4 shadow-[0_24px_48px_-16px_rgba(8,12,26,0.85),0_0_0_1px_rgba(248,246,242,0.5)] sm:h-[7rem] sm:px-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={rolesList[safeRoleIndex]}
                    initial={{ rotateX: -82, opacity: 0, y: -14 }}
                    animate={{ rotateX: 0, opacity: 1, y: 0 }}
                    exit={{ rotateX: 82, opacity: 0, y: 14 }}
                    transition={{ duration: 0.52, ease: EASE_CINEMATIC }}
                    className="flip-card-face font-display block text-balance text-center text-[clamp(1.18rem,2vw,1.65rem)] font-extrabold leading-[1.14] tracking-[-0.025em] text-[#1C2440]"
                  >
                    {rolesList[safeRoleIndex]}
                  </motion.span>
                </AnimatePresence>

                <motion.span
                  key={`glint-${safeRoleIndex}`}
                  aria-hidden="true"
                  initial={{ x: '-120%', opacity: 0 }}
                  animate={{ x: '220%', opacity: [0, 0.55, 0] }}
                  transition={{ duration: 0.9, delay: 0.12, ease: EASE_CINEMATIC }}
                  className="pointer-events-none absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                />
              </div>
            </motion.button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.44, ease: EASE_CINEMATIC }}
            className="mt-8 max-w-xl text-base leading-relaxed text-[#9FB2D9] sm:text-lg"
          >
            {profile.heroLead}
          </motion.p>

          {/* CTA row: 1 magnetic primary + 1 quiet secondary text action */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.56, ease: EASE_CINEMATIC }}
            className="mt-9 flex flex-wrap items-center gap-5"
          >
            <Magnetic strength={0.22}>
              <a
                href="#contact"
                className="btn-primary-tactile inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-7 py-3.5 text-sm font-semibold sm:text-base"
              >
                <span>Start a project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Magnetic>

            <a
              href="#work"
              className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-2 py-3 text-sm font-medium text-[#F8F6F2] transition-colors hover:text-[#6E9BE0] sm:text-base"
            >
              <span>See my work</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </a>
          </motion.div>
        </motion.div>

        {/* Right visual anchor: sculpted floating portrait with desktop scroll parallax (5 cols) */}
        <motion.div
          style={isDesktop ? { y: portraitY, scale: portraitScale } : undefined}
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2, ease: EASE_CINEMATIC }}
          className="relative mx-auto w-full max-w-[440px] lg:col-span-5 lg:ml-auto lg:mr-0 lg:max-w-none lg:will-change-transform"
        >
          {/* Ambient asymmetrical rim glow (lightweight radial on mobile, animated on desktop) */}
          {isDesktop ? (
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.65, 1, 0.65], scale: [1, 1.05, 1] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(circle_at_75%_22%,rgba(232,144,10,0.22),transparent_58%),radial-gradient(circle_at_20%_82%,rgba(110,155,224,0.24),transparent_60%)]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] bg-[radial-gradient(circle_at_75%_22%,rgba(232,144,10,0.2),transparent_60%),radial-gradient(circle_at_20%_82%,rgba(110,155,224,0.2),transparent_62%)]"
            />
          )}

          <TiltSurface maxTilt={6} className="w-full">
            <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-[#9FB2D9]/20 bg-[#232D52] shadow-[0_38px_80px_-28px_rgba(6,10,22,0.9),0_12px_28px_-14px_rgba(110,155,224,0.18)]">
              {!imgError ? (
                <motion.img
                  src={profile.portraitSrc}
                  alt={profile.portraitAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  initial={{ scale: 1.08 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.3, delay: 0.22, ease: EASE_CINEMATIC }}
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#232D52] to-[#1C2440] p-8 text-center">
                  <span className="font-display text-5xl font-extrabold text-[#F8F6F2]/80">
                    AI
                  </span>
                  <span className="mt-3 text-sm text-[#9FB2D9]">
                    {profile.fullName}
                  </span>
                </div>
              )}

              {/* Seamless editorial vignette scrim */}
              <div aria-hidden="true" className="portrait-vignette absolute inset-0" />

              {/* Subtle bottom caption inside frame */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.65, ease: EASE_CINEMATIC }}
                className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4"
              >
                <div>
                  <p className="font-display text-lg font-extrabold tracking-tight text-[#F8F6F2]">
                    {profile.portraitCaption}
                  </p>
                  <p className="text-xs font-medium text-[#9FB2D9]">
                    {profile.portraitSubcaption}
                  </p>
                </div>
                <span className="font-display tabular-nums text-xs font-bold tracking-widest text-[#E8900A]">
                  {profile.copyrightYear}
                </span>
              </motion.div>
            </div>
          </TiltSurface>
        </motion.div>
      </div>

      {/* Bottom full-width metadata strip with subtle animated scroll cue */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.72, ease: EASE_CINEMATIC }}
        className="relative z-10 mx-auto mt-6 flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 border-t border-[#9FB2D9]/12 px-6 pt-5 text-xs text-[#9FB2D9] sm:text-sm md:px-10"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[#F8F6F2]">{profile.availability}</span>
          <span aria-hidden="true" className="text-[#9FB2D9]/40">
            ·
          </span>
          <span>{profile.location}</span>
        </div>

        <a
          href="#about"
          className="group inline-flex items-center gap-2 text-[#9FB2D9] transition-colors hover:text-[#F8F6F2]"
        >
          <span>Scroll to explore</span>
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        </a>
      </motion.div>
    </section>
  );
}
