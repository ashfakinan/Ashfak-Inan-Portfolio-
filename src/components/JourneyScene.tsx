import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { usePortfolio } from '../contexts/PortfolioContext';
import { EASE_CINEMATIC, MaskedReveal } from './MotionPrimitives';

export function JourneyScene() {
  const { experience } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  // Continuous scroll-linked spine line down the timeline
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 65%', 'end 75%'],
  });
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const nodes = itemRefs.current.filter((el): el is HTMLElement => Boolean(el));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const idx = nodes.indexOf(visible[0].target as HTMLElement);
          if (idx !== -1) setActiveIndex(idx);
        }
      },
      { rootMargin: '-34% 0px -42% 0px', threshold: [0.15, 0.4, 0.7] }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const safeIndex = Math.min(activeIndex, Math.max(0, experience.length - 1));
  const activeEntry = experience[safeIndex] ?? experience[0];
  const progressScale = experience.length ? (safeIndex + 1) / experience.length : 1;
  if (!activeEntry) return null;

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative py-28 md:py-36 lg:py-44"
    >
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Left sticky oversized year anchor (5 cols) */}
          <div className="lg:col-span-5">
            <div className="max-w-full lg:sticky lg:top-32" style={{ width: '501.208px' }}>
              <motion.p
                initial={{ opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
                className="text-sm font-medium tracking-wide text-[#E8900A]"
              >
                My Story
              </motion.p>

              <h2 className="font-display mt-4 text-[clamp(2rem,4vw,3.35rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-[#F8F6F2]">
                <MaskedReveal delay={0.05}>Let&apos;s go back</MaskedReveal>{' '}
                <MaskedReveal delay={0.14}>in time.</MaskedReveal>
              </h2>

              {/* Massive animated odometer year */}
              <div className="relative mt-5 flex min-h-[5.5rem] items-center overflow-hidden sm:min-h-[6.75rem] lg:mt-6 lg:min-h-[8rem]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activeEntry.year}
                    initial={{ y: '88%', opacity: 0, scale: 0.94 }}
                    animate={{ y: '0%', opacity: 1, scale: 1 }}
                    exit={{ y: '-88%', opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.48, ease: EASE_CINEMATIC }}
                    className="font-display block w-fit origin-left whitespace-nowrap py-2 pr-4 text-[clamp(3.15rem,6vw,5.85rem)] font-extrabold leading-[1.12] tracking-[-0.04em] text-[#F8F6F2] will-change-transform"
                  >
                    {activeEntry.year}
                  </motion.span>
                </AnimatePresence>
              </div>

              {/* Active range & slim timeline progress bar */}
              <div className="mt-4 max-w-xs">
                <div className="flex items-center justify-between text-xs font-medium text-[#9FB2D9]">
                  <span>{activeEntry.period}</span>
                  <span className="tabular-nums text-[#F8F6F2]">
                    {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(experience.length).padStart(2, '0')}
                  </span>
                </div>
                <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-[#9FB2D9]/18">
                  <motion.div
                    animate={{ scaleX: progressScale }}
                    transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                    className="h-full origin-left bg-gradient-to-r from-[#E8900A] to-[#6E9BE0]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right vertical experience stream with scroll-drawn spine (6 cols) */}
          <div className="relative lg:col-span-6 lg:col-start-7">
            {/* Base track rail */}
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-[5px] top-4 w-px bg-[#9FB2D9]/16"
            />
            {/* Animated scroll-filled amber -> blue spine */}
            <motion.div
              aria-hidden="true"
              style={{ scaleY: spineScaleY }}
              className="absolute bottom-4 left-[5px] top-4 w-[1.5px] origin-top bg-gradient-to-b from-[#E8900A] via-[#6E9BE0] to-[#6E9BE0]/60 will-change-transform"
            />

            <div className="space-y-12 md:space-y-16">
              {experience.map((entry, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <motion.article
                    key={entry.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    initial={{ opacity: 0, x: 24, y: 20 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.72,
                      delay: idx * 0.06,
                      ease: EASE_CINEMATIC,
                    }}
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className="group relative cursor-pointer pl-9 md:pl-12"
                  >
                    {/* Functional timeline progress marker */}
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        scale: isActive ? 1.2 : 1,
                        backgroundColor: isActive ? '#E8900A' : '#232D52',
                      }}
                      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                      className={`absolute left-0 top-2 h-[11px] w-[11px] rounded-full ${
                        isActive
                          ? 'ring-4 ring-[#E8900A]/24'
                          : 'ring-2 ring-[#9FB2D9]/40 group-hover:ring-[#6E9BE0]'
                      }`}
                    />

                    <div className="relative rounded-3xl p-6 sm:p-8">
                      {/* Gliding glass highlight plate that travels between active cards */}
                      {isActive && (
                        <motion.div
                          layoutId="journeyActiveCard"
                          transition={{ type: 'spring', stiffness: 280, damping: 30 }}
                          className="glass-panel pointer-events-none absolute inset-0 -z-10 rounded-3xl"
                        />
                      )}

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#9FB2D9]">
                        <span className={isActive ? 'text-[#E8900A]' : 'text-[#6E9BE0]'}>
                          {entry.period}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.location}</span>
                      </div>

                      <h3 className="font-display mt-3 text-xl font-extrabold tracking-tight text-[#F8F6F2] transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
                        {entry.role}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-[#6E9BE0]">
                        {entry.organization}
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-[#9FB2D9] sm:text-base">
                        {entry.summary}
                      </p>

                      <p className="mt-5 text-xs font-medium text-[#F8F6F2]/75">
                        {entry.focus.join(' · ')}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
