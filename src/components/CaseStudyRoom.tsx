import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import type { ProjectCaseStudy } from '../data/portfolio';
import { usePortfolio } from '../contexts/PortfolioContext';
import { ProjectMockup } from './ProjectMockup';
import {
  AnimatedCounter,
  EASE_CINEMATIC,
  Magnetic,
  MaskedReveal,
} from './MotionPrimitives';

interface CaseStudyRoomProps {
  project: ProjectCaseStudy;
  onClose: () => void;
  onSwitchProject: (project: ProjectCaseStudy) => void;
  onDiscussProject: (projectTitle: string) => void;
}

export function CaseStudyRoom({
  project,
  onClose,
  onSwitchProject,
  onDiscussProject,
}: CaseStudyRoomProps) {
  const { projects } = usePortfolio();
  const scrollRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    container: scrollRef,
  });
  const roomProgressScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const currentIdx = Math.max(0, projects.findIndex((p) => p.id === project.id));
  const nextProject = projects[(currentIdx + 1) % projects.length] ?? project;
  const prevProject =
    projects[(currentIdx - 1 + projects.length) % projects.length] ?? project;

  const isAmber = project.accent === 'amber';
  const accentText = isAmber ? 'text-[#E8900A]' : 'text-[#6E9BE0]';
  const roomGlow = isAmber
    ? 'bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(232,144,10,0.22),transparent_68%)]'
    : 'bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(110,155,224,0.24),transparent_68%)]';

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [project.id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const titleWords = project.title.split(' ');

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.52, ease: EASE_CINEMATIC }}
      className="fixed inset-0 z-50 flex flex-col bg-[#1C2440] will-change-transform"
    >
      {/* Ambient top lighting unique to the opened door */}
      <div aria-hidden="true" className={`pointer-events-none fixed inset-0 ${roomGlow}`} />
      <div aria-hidden="true" className="bg-grain hidden pointer-events-none fixed inset-0 mix-blend-overlay md:block" />

      {/* Top utility bar inside the room with scroll progress hairline */}
      <div className="relative z-20 flex shrink-0 items-center justify-between gap-4 border-b border-[#9FB2D9]/14 bg-[#1C2440]/92 px-5 py-4 md:bg-[#1C2440]/82 md:px-10 md:backdrop-blur-xl">
        <button
          type="button"
          onClick={onClose}
          className="btn-secondary-tactile inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to the doors</span>
        </button>

        <p className="hidden truncate text-xs font-medium text-[#9FB2D9] sm:block">
          <span className={`font-display tabular-nums font-bold ${accentText}`}>
            {project.index}
          </span>
          <span className="mx-2 text-[#9FB2D9]/40">·</span>
          <span className="text-[#F8F6F2]">{project.title}</span>
          <span className="mx-2 text-[#9FB2D9]/40">·</span>
          <span className="tabular-nums">{project.year}</span>
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchProject(prevProject)}
            aria-label={`Previous project: ${prevProject.title}`}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#9FB2D9]/20 bg-[#232D52]/70 text-[#F8F6F2] transition-all duration-200 hover:scale-105 hover:border-[#6E9BE0]/50 hover:text-[#6E9BE0]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchProject(nextProject)}
            aria-label={`Next project: ${nextProject.title}`}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#9FB2D9]/20 bg-[#232D52]/70 text-[#F8F6F2] transition-all duration-200 hover:scale-105 hover:border-[#6E9BE0]/50 hover:text-[#6E9BE0]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <motion.div
          aria-hidden="true"
          style={{ scaleX: roomProgressScale }}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left ${
            isAmber
              ? 'bg-gradient-to-r from-[#E8900A] to-[#F5B041]'
              : 'bg-gradient-to-r from-[#6E9BE0] to-[#9FB2D9]'
          }`}
        />
      </div>

      {/* Scrollable case study interior */}
      <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1160px] px-6 py-14 md:px-10 md:py-20">
          {/* Room Hero */}
          <motion.div
            key={`hero-${project.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#9FB2D9] sm:text-sm">
              <span className={accentText}>{project.discipline}</span>
              <span aria-hidden="true">·</span>
              <span>{project.client}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.year}</span>
            </div>

            <h2 className="font-display mt-5 text-[clamp(2.5rem,6.5vw,5.4rem)] font-extrabold leading-[0.97] tracking-[-0.035em] text-[#F8F6F2]">
              {titleWords.map((word, idx) => (
                <span key={`${word}-${idx}`} className="mr-[0.22em] inline-block last:mr-0">
                  <MaskedReveal immediate delay={0.08 + idx * 0.08}>
                    {word}
                  </MaskedReveal>
                </span>
              ))}
            </h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.25, ease: EASE_CINEMATIC }}
              className="mt-6 max-w-2xl text-lg leading-relaxed text-[#9FB2D9] sm:text-xl"
            >
              {project.tagline}
            </motion.p>

            {project.liveUrl && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: EASE_CINEMATIC }}
                className="mt-7 flex flex-wrap items-center gap-4"
              >
                <Magnetic strength={0.2}>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary-tactile inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-6 py-3 text-sm font-semibold"
                  >
                    <span>{project.liveLabel ?? 'Visit live site'}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Magnetic>
                <span className="text-xs text-[#9FB2D9]">
                  {project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </span>
              </motion.div>
            )}

            {/* Key outcomes row with animated counters — clean stacked rows on mobile */}
            <div className="relative mt-10 grid grid-cols-1 divide-y divide-[#9FB2D9]/14 py-2 sm:grid-cols-3 sm:gap-6 sm:divide-y-0 sm:py-7">
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.2, ease: EASE_CINEMATIC }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-[#9FB2D9]/18"
              />
              {project.metrics.map((metric, idx) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.26 + idx * 0.08,
                    ease: EASE_CINEMATIC,
                  }}
                  className="flex items-center justify-between gap-5 py-4 sm:block sm:py-0"
                >
                  <p className={`font-display shrink-0 text-xl font-extrabold sm:text-3xl lg:text-4xl ${accentText}`}>
                    <AnimatedCounter value={metric.value} />
                  </p>
                  <p className="max-w-[13rem] text-right text-xs text-[#9FB2D9] sm:mt-1.5 sm:max-w-none sm:text-left sm:text-sm">
                    {metric.label}
                  </p>
                </motion.div>
              ))}
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.34, ease: EASE_CINEMATIC }}
                className="absolute inset-x-0 bottom-0 h-px origin-left bg-[#9FB2D9]/18"
              />
            </div>
          </motion.div>

          {/* Alternating showcase screens */}
          <div className="mt-16 space-y-20 md:mt-24 md:space-y-28">
            {project.screens.map((screen, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <motion.div
                  key={screen.id}
                  initial={{ opacity: 0, y: 38 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.78, ease: EASE_CINEMATIC }}
                  className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
                >
                  <div
                    className={`lg:col-span-5 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    <p className={`text-xs font-semibold tracking-wide ${accentText}`}>
                      {screen.eyebrow}
                    </p>
                    <h3 className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#F8F6F2] sm:text-3xl">
                      {screen.title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#9FB2D9] sm:text-base">
                      {screen.description}
                    </p>
                    <ul className="mt-6 space-y-2.5">
                      {screen.highlights.map((item, hIdx) => (
                        <motion.li
                          key={item}
                          initial={{ opacity: 0, x: -12 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{
                            duration: 0.45,
                            delay: 0.1 + hIdx * 0.06,
                            ease: EASE_CINEMATIC,
                          }}
                          className="flex items-start gap-2.5 text-xs text-[#F8F6F2]/90 sm:text-sm"
                        >
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${accentText}`}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 20 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.78, delay: 0.1, ease: EASE_CINEMATIC }}
                    className={`lg:col-span-7 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
                  >
                    <ProjectMockup variant={screen.variant} />
                  </motion.div>
                </motion.div>
              );
            })}
          </div>

          {/* Problem / Built / Result breakdown with staggered entrance */}
          <div className="mt-24 grid grid-cols-1 gap-10 border-t border-[#9FB2D9]/16 pt-14 md:grid-cols-3">
            {[
              { title: 'Problem', body: project.problem },
              { title: 'Built', body: project.built },
              { title: 'Result', body: project.result },
            ].map((block, idx) => (
              <motion.div
                key={block.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.09,
                  ease: EASE_CINEMATIC,
                }}
              >
                <h4 className="font-display text-lg font-extrabold text-[#F8F6F2]">
                  {block.title}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-[#9FB2D9]">
                  {block.body}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Role, deliverables & tools */}
          <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#9FB2D9]/14 pt-10 md:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-[#9FB2D9]">Role</p>
              <p className="mt-1.5 text-sm font-medium text-[#F8F6F2]">{project.role}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#9FB2D9]">Focus &amp; Stack</p>
              <p className="mt-1.5 text-sm font-medium text-[#F8F6F2]">
                {project.stack.join(' · ')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 md:justify-end">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E9BE0] transition-colors hover:text-[#F8F6F2]"
                >
                  <span>{project.liveLabel ?? 'Visit live link'}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="text-xs font-medium text-[#9FB2D9]">
                  {project.liveLabel ?? 'No public link'}
                </span>
              )}
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={() => onDiscussProject(project.title)}
                  className="btn-primary-tactile inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  <span>Build something similar</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </Magnetic>
            </div>
          </div>

          {/* Next door transition footer */}
          <div className="mt-20 border-t border-[#9FB2D9]/16 pt-12">
            <button
              type="button"
              onClick={() => onSwitchProject(nextProject)}
              className="group flex w-full cursor-pointer items-center justify-between gap-6 text-left"
            >
              <div>
                <p className="text-xs font-medium text-[#9FB2D9]">
                  Next door · {nextProject.index}
                </p>
                <p className="font-display mt-2 text-[clamp(1.75rem,4vw,3.2rem)] font-extrabold tracking-tight text-[#F8F6F2] transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-[#E8900A]">
                  {nextProject.title}
                </p>
              </div>
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#9FB2D9]/20 bg-[#232D52]/70 text-[#F8F6F2] transition-all duration-300 group-hover:translate-x-1.5 group-hover:scale-105 group-hover:border-[#E8900A]/50 group-hover:text-[#E8900A]">
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
