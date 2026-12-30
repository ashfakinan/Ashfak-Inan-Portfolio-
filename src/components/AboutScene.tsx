import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { usePortfolio } from '../contexts/PortfolioContext';
import { AnimatedCounter, EASE_CINEMATIC, MaskedReveal } from './MotionPrimitives';

export function AboutScene() {
  const { profile, capabilities } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Subtle opposing vertical drift between editorial column & capabilities column
  const leftDrift = useTransform(scrollYProgress, [0, 1], ['24px', '-24px']);
  const rightDrift = useTransform(scrollYProgress, [0, 1], ['-18px', '22px']);

  const headlineLines = profile.aboutHeadline.split(' ');

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-28 md:py-36 lg:py-44"
    >
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial statement & narrative (6 cols) */}
          <motion.div
            style={{ y: leftDrift }}
            className="flex flex-col justify-between will-change-transform lg:col-span-6"
          >
            <div>
              <motion.p
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
                className="text-sm font-medium tracking-wide text-[#E8900A]"
              >
                About &amp; Approach
              </motion.p>

              <h2 className="font-display mt-5 text-[clamp(2.25rem,4.6vw,3.9rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#F8F6F2]">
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
                    viewport={{ once: true, amount: 0.35 }}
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

            {/* Quiet unboxed metrics strip with animated count-up numbers */}
            <div className="relative mt-12 grid grid-cols-3 gap-6 pt-8">
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.9, ease: EASE_CINEMATIC }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-[#9FB2D9]/20"
              />
              {profile.aboutStats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.12 + idx * 0.1,
                    ease: EASE_CINEMATIC,
                  }}
                >
                  <p className="font-display text-3xl font-extrabold tracking-tight text-[#F8F6F2] sm:text-4xl">
                    <AnimatedCounter value={stat.value} />
                  </p>
                  <p className="mt-2 text-xs leading-snug text-[#9FB2D9] sm:text-sm">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right hairline-divided capability rows with animated rules (5 cols) */}
          <motion.div
            style={{ y: rightDrift }}
            className="flex flex-col justify-center will-change-transform lg:col-span-5 lg:col-start-8"
          >
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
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
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-[#9FB2D9]/18"
              />

              {capabilities.map((cap, idx) => (
                <motion.div
                  key={cap.index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.68,
                    delay: idx * 0.1,
                    ease: EASE_CINEMATIC,
                  }}
                  className="group relative py-7"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-display tabular-nums text-sm font-bold text-[#6E9BE0] transition-all duration-300 group-hover:scale-110 group-hover:text-[#E8900A]">
                      {cap.index}.
                    </span>
                    <div className="flex-1 transition-transform duration-300 ease-out group-hover:translate-x-2">
                      <h3 className="font-display text-xl font-extrabold tracking-tight text-[#F8F6F2] transition-colors duration-300 group-hover:text-[#F8F6F2] sm:text-2xl">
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
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.8,
                      delay: 0.15 + idx * 0.08,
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
