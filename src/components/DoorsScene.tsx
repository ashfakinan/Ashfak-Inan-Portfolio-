import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import type { ProjectCaseStudy } from '../data/portfolio';
import { usePortfolio } from '../contexts/PortfolioContext';
import { EASE_CINEMATIC, Magnetic, MaskedReveal } from './MotionPrimitives';

interface DoorVisualClasses {
  leafGradient: string;
  innerGlow: string;
  floorSpill: string;
  frameBorder: string;
  plaque: string;
  handle: string;
  accentText: string;
  previewBorder: string;
}

const AMBER_DOOR_FALLBACK: DoorVisualClasses = {
  leafGradient: 'bg-gradient-to-b from-[#C7790A] via-[#9E5D05] to-[#6E3E02]',
  innerGlow:
    'bg-[radial-gradient(ellipse_85%_80%_at_75%_50%,#F8F6F2_0%,#E8900A_42%,rgba(232,144,10,0.08)_100%)]',
  floorSpill:
    'bg-gradient-to-b from-[#E8900A]/38 via-[#E8900A]/10 to-transparent',
  frameBorder: 'border-[#E8900A]/35',
  plaque: 'bg-[#F8F6F2] text-[#1C2440]',
  handle: 'from-[#F8F6F2] to-[#D9C7A3]',
  accentText: 'text-[#E8900A]',
  previewBorder: 'rgba(232, 144, 10, 0.28)',
};

const BLUE_DOOR_FALLBACK: DoorVisualClasses = {
  leafGradient: 'bg-gradient-to-b from-[#5B8AD4] via-[#3F6BB0] to-[#26467A]',
  innerGlow:
    'bg-[radial-gradient(ellipse_85%_80%_at_75%_50%,#F8F6F2_0%,#6E9BE0_44%,rgba(110,155,224,0.08)_100%)]',
  floorSpill:
    'bg-gradient-to-b from-[#6E9BE0]/38 via-[#6E9BE0]/10 to-transparent',
  frameBorder: 'border-[#6E9BE0]/40',
  plaque: 'bg-[#F8F6F2] text-[#1C2440]',
  handle: 'from-[#F8F6F2] to-[#B7CBEB]',
  accentText: 'text-[#6E9BE0]',
  previewBorder: 'rgba(110, 155, 224, 0.3)',
};

const DOOR_STYLES: Record<string, DoorVisualClasses> = {
  'baayan-automation': AMBER_DOOR_FALLBACK,
  'titan-os': BLUE_DOOR_FALLBACK,
  porikha: {
    leafGradient: 'bg-gradient-to-b from-[#A6650B] via-[#7E4B07] to-[#4E2E04]',
    innerGlow:
      'bg-[radial-gradient(ellipse_85%_80%_at_75%_50%,#F8F6F2_0%,#E8900A_45%,rgba(232,144,10,0.08)_100%)]',
    floorSpill:
      'bg-gradient-to-b from-[#E8900A]/34 via-[#E8900A]/08 to-transparent',
    frameBorder: 'border-[#E8900A]/32',
    plaque: 'bg-[#F8F6F2] text-[#1C2440]',
    handle: 'from-[#F7B64B] to-[#C27406]',
    accentText: 'text-[#E8900A]',
    previewBorder: 'rgba(232, 144, 10, 0.28)',
  },
  'clothing-store': {
    leafGradient: 'bg-gradient-to-b from-[#334C82] via-[#273B68] to-[#1A284A]',
    innerGlow:
      'bg-[radial-gradient(ellipse_85%_80%_at_75%_50%,#F8F6F2_0%,#9FB2D9_45%,rgba(110,155,224,0.08)_100%)]',
    floorSpill:
      'bg-gradient-to-b from-[#6E9BE0]/32 via-[#6E9BE0]/08 to-transparent',
    frameBorder: 'border-[#9FB2D9]/32',
    plaque: 'bg-[#E8900A] text-[#1C2440]',
    handle: 'from-[#F8F6F2] to-[#B7CBEB]',
    accentText: 'text-[#6E9BE0]',
    previewBorder: 'rgba(159, 178, 217, 0.28)',
  },
  'edtech-coaching': {
    leafGradient: 'bg-gradient-to-b from-[#4972B8] via-[#34548C] to-[#20355B]',
    innerGlow:
      'bg-[radial-gradient(ellipse_85%_80%_at_75%_50%,#F8F6F2_0%,#6E9BE0_44%,rgba(110,155,224,0.08)_100%)]',
    floorSpill:
      'bg-gradient-to-b from-[#6E9BE0]/34 via-[#6E9BE0]/08 to-transparent',
    frameBorder: 'border-[#6E9BE0]/36',
    plaque: 'bg-[#F8F6F2] text-[#1C2440]',
    handle: 'from-[#F8F6F2] to-[#C8D8F2]',
    accentText: 'text-[#6E9BE0]',
    previewBorder: 'rgba(110, 155, 224, 0.28)',
  },
  'gym-website': {
    leafGradient: 'bg-gradient-to-b from-[#9A6316] via-[#75480D] to-[#4A2C06]',
    innerGlow:
      'bg-[radial-gradient(ellipse_85%_80%_at_75%_50%,#F8F6F2_0%,#E8900A_45%,rgba(232,144,10,0.08)_100%)]',
    floorSpill:
      'bg-gradient-to-b from-[#E8900A]/32 via-[#E8900A]/08 to-transparent',
    frameBorder: 'border-[#E8900A]/30',
    plaque: 'bg-[#F8F6F2] text-[#1C2440]',
    handle: 'from-[#F8F6F2] to-[#E2C28E]',
    accentText: 'text-[#E8900A]',
    previewBorder: 'rgba(232, 144, 10, 0.26)',
  },
};

function getDoorStyle(project: ProjectCaseStudy): DoorVisualClasses {
  return (
    DOOR_STYLES[project.id] ??
    (project.accent === 'amber' ? AMBER_DOOR_FALLBACK : BLUE_DOOR_FALLBACK)
  );
}

interface DoorsSceneProps {
  openingProjectId: string | null;
  onSelectProject: (project: ProjectCaseStudy) => void;
}

export function DoorsScene({
  openingProjectId,
  onSelectProject,
}: DoorsSceneProps) {
  const { projects } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const doorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [hoveredId, setHoveredId] = useState<string>(projects[0]?.id ?? '');
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const touchMq = window.matchMedia('(hover: none), (pointer: coarse)');
    const deskMq = window.matchMedia('(min-width: 1024px)');
    const update = () => {
      setIsTouchDevice(touchMq.matches);
      setIsDesktop(deskMq.matches);
    };
    update();
    touchMq.addEventListener('change', update);
    deskMq.addEventListener('change', update);
    return () => {
      touchMq.removeEventListener('change', update);
      deskMq.removeEventListener('change', update);
    };
  }, []);

  // On mobile/touch devices (no hover), gently crack open the door in the center of the viewport as you scroll
  useEffect(() => {
    if (!isTouchDevice || openingProjectId !== null) return;
    const nodes = doorRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const projectId = (visible[0].target as HTMLElement).dataset.projectId;
          if (projectId) setHoveredId(projectId);
        }
      },
      { rootMargin: '-28% 0px -32% 0px', threshold: [0.2, 0.5, 0.8] }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [isTouchDevice, openingProjectId, projects.length]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const colEvenY = useTransform(scrollYProgress, [0, 1], ['22px', '-18px']);
  const colOddY = useTransform(scrollYProgress, [0, 1], ['-12px', '16px']);

  const activeProject =
    projects.find((p) => p.id === (openingProjectId ?? hoveredId)) ?? projects[0];
  if (!activeProject) return null;
  const activeStyle = getDoorStyle(activeProject);
  const headlineWords = 'Magic happens behind the doors.'.split(' ');

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-center py-28 md:py-36"
    >
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-10">
        {/* Section header */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
              className="text-sm font-medium tracking-wide text-[#6E9BE0]"
            >
              Selected Work · {String(projects.length).padStart(2, '0')} Projects
            </motion.p>
            <h2 className="font-display mt-4 text-[clamp(2.4rem,5.4vw,4.5rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#F8F6F2]">
              {headlineWords.map((word, idx) => (
                <span key={`${word}-${idx}`} className="mr-[0.22em] inline-block last:mr-0">
                  <MaskedReveal delay={idx * 0.06}>{word}</MaskedReveal>
                </span>
              ))}
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.68, delay: 0.2, ease: EASE_CINEMATIC }}
            className="max-w-xs text-sm leading-relaxed text-[#9FB2D9] lg:text-right"
          >
            {isTouchDevice
              ? 'Scroll to peek each door open, or tap any project to step inside the full breakdown and live link.'
              : 'Hover a door to peek inside, or click any project to step into the full breakdown and live link.'}
          </motion.p>
        </div>

        {/* Live glassmorphic preview stage */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.72, delay: 0.14, ease: EASE_CINEMATIC }}
          className="mt-10 lg:mt-12"
        >
          <motion.div
            animate={{ borderColor: activeStyle.previewBorder }}
            transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
            className="glass-panel min-h-[170px] rounded-3xl p-6 transition-shadow duration-500 sm:p-8"
          >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.34, ease: EASE_CINEMATIC }}
              className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#9FB2D9]">
                  <span className={`font-display tabular-nums font-bold ${activeStyle.accentText}`}>
                    {activeProject.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.discipline}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeProject.year}</span>
                </div>
                <h3 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#F8F6F2] sm:text-3xl">
                  {activeProject.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9FB2D9]">
                  {activeProject.doorSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
                {activeProject.deliverables.map((item, idx) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: idx * 0.05,
                      ease: EASE_CINEMATIC,
                    }}
                    className="flex items-start gap-2.5 text-xs leading-snug text-[#F8F6F2]/90 sm:text-sm"
                  >
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${activeStyle.accentText}`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:col-span-2 lg:flex-col lg:items-end lg:justify-center">
                <Magnetic strength={0.2}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(activeProject)}
                    className="btn-secondary-tactile inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-semibold"
                  >
                    <span>Open door</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Magnetic>
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`nav-link-underline inline-flex items-center gap-1 whitespace-nowrap px-1 py-1 text-xs font-semibold transition-colors hover:text-[#F8F6F2] ${activeStyle.accentText}`}
                  >
                    <span>{activeProject.liveLabel ?? 'Visit live'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Six arched 3D interactive doors in a balanced 2×3 mobile / 3×2 desktop grid */}
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:mt-16 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16">
          {projects.map((project, idx) => {
            const style = getDoorStyle(project);
            const isOpening = openingProjectId === project.id;
            const isOtherOpening =
              openingProjectId !== null && openingProjectId !== project.id;
            const isHovered = hoveredId === project.id && openingProjectId === null;
            const isMiddleCol = idx % 3 === 1;

            const doorRotateY = isOpening ? -114 : isHovered ? -32 : 0;

            return (
              <motion.div
                key={project.id}
                ref={(el) => {
                  doorRefs.current[idx] = el;
                }}
                data-project-id={project.id}
                style={isDesktop ? { y: isMiddleCol ? colOddY : colEvenY } : undefined}
                className="relative lg:will-change-transform"
              >
                <motion.div
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.68,
                    delay: (idx % (isDesktop ? 3 : 2)) * 0.08,
                    ease: EASE_CINEMATIC,
                  }}
                >
                  <motion.div
                    animate={{
                      opacity: isOtherOpening ? 0.24 : 1,
                      scale: isOpening ? 1.05 : isOtherOpening ? 0.96 : isHovered ? 1.02 : 1,
                      y: isHovered && !isOpening ? -5 : 0,
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={{
                      duration: isOpening ? 0.5 : 0.38,
                      ease: EASE_CINEMATIC,
                    }}
                    className="flex flex-col items-center"
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredId(project.id)}
                      onFocus={() => setHoveredId(project.id)}
                      onClick={() => {
                        setHoveredId(project.id);
                        onSelectProject(project);
                      }}
                      aria-label={`Open ${project.title} case study`}
                      className="door-perspective group relative w-full max-w-[268px] cursor-pointer focus-visible:rounded-t-[9rem] focus-visible:rounded-b-xl"
                    >
                      <div
                        className={`relative aspect-[3/4.6] w-full overflow-hidden rounded-t-[9rem] rounded-b-lg border-[3px] bg-[#101629] shadow-[0_34px_60px_-28px_rgba(4,7,18,0.95)] transition-colors duration-300 ${style.frameBorder}`}
                      >
                        <motion.div
                          aria-hidden="true"
                          animate={{
                            opacity: isOpening ? 1 : isHovered ? 0.94 : 0.14,
                            scale: isOpening ? 1.18 : 1,
                          }}
                          transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                          className={`absolute inset-0 ${style.innerGlow}`}
                        />

                        <div
                          aria-hidden="true"
                          className="absolute inset-x-4 bottom-0 top-14 flex flex-col items-end justify-end pb-6 pr-2 opacity-70"
                        >
                          <span className="font-display text-xs font-extrabold tracking-widest text-[#1C2440]">
                            ENTER
                          </span>
                        </div>

                        <motion.div
                          animate={{ rotateY: doorRotateY }}
                          transition={{
                            duration: isOpening ? 0.62 : 0.52,
                            ease: EASE_CINEMATIC,
                          }}
                          className={`door-leaf-3d relative z-10 flex h-full w-full flex-col items-center overflow-hidden rounded-t-[8.7rem] rounded-b-md shadow-[10px_0_28px_rgba(4,7,18,0.55)] ${style.leafGradient}`}
                        >
                          <div
                            aria-hidden="true"
                            className="door-fluting absolute inset-0 rounded-t-[8.7rem] rounded-b-md"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3.5 rounded-t-[7.6rem] rounded-b-sm border border-[#F8F6F2]/16"
                          />

                          <motion.div
                            key={isHovered ? `sheen-${project.id}-on` : `sheen-${project.id}-off`}
                            aria-hidden="true"
                            initial={{ x: '-140%', opacity: 0 }}
                            animate={
                              isHovered
                                ? { x: '220%', opacity: [0, 0.24, 0] }
                                : { x: '-140%', opacity: 0 }
                            }
                            transition={{ duration: 0.9, ease: EASE_CINEMATIC }}
                            className="pointer-events-none absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white to-transparent"
                          />

                          <div
                            className={`door-plaque relative z-10 mt-10 flex items-center gap-1.5 rounded-md px-2.5 py-1 sm:mt-16 sm:gap-2 sm:px-4 sm:py-1.5 ${style.plaque}`}
                          >
                            <span className="font-display tabular-nums text-[9px] font-extrabold opacity-70 sm:text-xs">
                              {project.index}
                            </span>
                            <span className="font-display whitespace-nowrap text-[11px] font-extrabold tracking-tight sm:text-sm">
                              {project.doorLabel}
                            </span>
                          </div>

                          <div
                            aria-hidden="true"
                            className="mt-auto mb-6 h-[30%] w-[68%] rounded-sm border border-[#F8F6F2]/12 bg-[#0B1020]/14 sm:mb-8"
                          />

                          <div
                            aria-hidden="true"
                            className="absolute right-3 top-[54%] z-20 flex items-center sm:right-4"
                          >
                            <span className="h-3 w-3 rounded-full bg-[#1C2440]/45 ring-1 ring-[#F8F6F2]/30 sm:h-3.5 sm:w-3.5" />
                            <motion.span
                              animate={{
                                rotate: isOpening ? -22 : isHovered ? -14 : 0,
                              }}
                              transition={{ duration: 0.25, ease: EASE_CINEMATIC }}
                              className={`-ml-6 h-1.5 w-6 origin-right rounded-full bg-gradient-to-b shadow-md sm:-ml-7 sm:h-2 sm:w-7 ${style.handle}`}
                            />
                          </div>
                        </motion.div>
                      </div>

                      {/* Lightweight floor spill glow (no mobile blur-xl GPU penalty) */}
                      <motion.div
                        aria-hidden="true"
                        animate={{
                          opacity: isOpening ? 0.92 : isHovered ? 0.72 : 0.12,
                          scaleX: isOpening ? 1.24 : isHovered ? 1.06 : 0.78,
                        }}
                        transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
                        className={`pointer-events-none mx-auto -mt-1 h-9 w-[86%] origin-top rounded-b-full sm:h-12 sm:w-[88%] md:blur-xl ${style.floorSpill}`}
                      />
                    </button>

                    <div className="mt-1 text-center">
                      <p className="font-display text-sm font-extrabold text-[#F8F6F2] sm:text-base">
                        {project.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9FB2D9]">
                        {project.discipline}
                      </p>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`nav-link-underline mt-2 inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:text-[#F8F6F2] ${style.accentText}`}
                        >
                          <span>{project.liveLabel ?? 'Visit live'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
