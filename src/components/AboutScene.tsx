import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { usePortfolio } from '../contexts/PortfolioContext';
import { AnimatedCounter, EASE_CINEMATIC, MaskedReveal } from './MotionPrimitives';

export function AboutScene() {
  const { profile, capabilities } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Subtle opposing vertical drift between editorial column & capabilities column (desktop only)
  const leftDrift = useTransform(scrollYProgress, [0, 1], ['24px', '-24px']);
  const rightDrift = useTransform(scrollYProgress, [0, 1], ['-18px', '22px']);

  const headlineLines = profile.aboutHeadline.split(' ');

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-24 md:py-36 lg:py-44"
    >
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial statement & narrative (6 cols) */}
          <motion.div
            style={isDesktop ? { y: leftDrift } : undefined}
            className="flex flex-col justify-between lg:col-span-6 lg:will-change-transform"
          >
            <div>
              <motion.p
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
                className="text-sm font-medium tracking-wide text-[#E8900A]"
              >
                About &amp; Approach
              </motion.p>

              <h2 className="font-display mt-5 text-[clamp(2.15rem,4.6vw,3.9rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#F8F6F2]">
                {headlineLines.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="mr-[0.22em] inline-block last:mr-0">
                    <MaskedReveal delay={idx * 0.04}>{word}</MaskedReveal>
                  </span>
                ))}
              </h2>

              <div className="mt-8 space-y-5 text-base leading-relaxed text-[#9FB2D9] sm:text-lg">
                {profile.aboutParagraphs.map((paragraph, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.72,
                      delay: 0.14 + idx * 0.12,
                      ease: EASE_CINEMATIC,
                    }}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>
            </div>

            {/* Quiet unboxed metrics strip — clean stacked rows on mobile so wide Syne digits never collide */}
            <div className="relative mt-12 grid grid-cols-1 divide-y divide-[#9FB2D9]/14 pt-2 sm:grid-cols-3 sm:gap-6 sm:divide-y-0 sm:pt-8">
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.9, ease: EASE_CINEMATIC }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-[#9FB2D9]/20"
              />
              {profile.aboutStats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.65,
                    delay: 0.1 + idx * 0.08,
                    ease: EASE_CINEMATIC,
                  }}
                  className="flex items-center justify-between gap-5 py-5 sm:block sm:py-0"
                >
                  <p className="font-display shrink-0 text-[clamp(1.65rem,3vw,2.35rem)] font-extrabold leading-none tracking-[-0.03em] text-[#F8F6F2]">
                    <AnimatedCounter value={stat.value} />
                  </p>
                  <p className="max-w-[13rem] text-right text-xs leading-snug text-[#9FB2D9] sm:mt-2.5 sm:max-w-none sm:text-left sm:text-sm">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right hairline-divided capability rows with animated rules (5 cols) */}
          <motion.div
            style={isDesktop ? { y: rightDrift } : undefined}
            className="flex flex-col justify-center lg:col-span-5 lg:col-start-8 lg:will-change-transform"
          >
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
              className="mb-6 text-sm font-medium text-[#9FB2D9]"
            >
              Core disciplines
            </motion.p>

            <div className="relative">
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-[#9FB2D9]/18"
              />

              {capabilities.map((cap, idx) => (
                <motion.div
                  key={cap.index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileTap={{ scale: 0.99 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.62,
                    delay: idx * 0.08,
                    ease: EASE_CINEMATIC,
                  }}
                  className="group relative rounded-2xl py-7 transition-colors active:bg-[#232D52]/35"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-display tabular-nums shrink-0 text-sm font-bold text-[#6E9BE0] transition-all duration-300 group-hover:scale-110 group-hover:text-[#E8900A]">
                      {cap.index}.
                    </span>
                    <div className="min-w-0 flex-1 transition-transform duration-300 ease-out group-hover:translate-x-2">
                      <h3 className="font-display text-xl font-extrabold tracking-tight text-[#F8F6F2] transition-colors duration-300 sm:text-2xl">
                        {cap.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#9FB2D9]">
                        {cap.summary}
                      </p>
                      <p className="mt-3 text-xs font-medium text-[#6E9BE0]/90 transition-colors duration-300 group-hover:text-[#E8900A]">
                        {cap.deliverables}
                      </p>
                    </div>
                  </div>

                  {/* Animated bottom hairline rule */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.8,
                      delay: 0.12 + idx * 0.08,
                      ease: EASE_CINEMATIC,
                    }}
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-[#9FB2D9]/14 transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-[#E8900A]/55 group-hover:to-[#6E9BE0]/20"
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
