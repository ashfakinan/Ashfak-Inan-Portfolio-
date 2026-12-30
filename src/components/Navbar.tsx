import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';
import { EASE_CINEMATIC, Magnetic } from './MotionPrimitives';

const NAV_ITEMS = [
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Journey', href: '#journey', id: 'journey' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export function Navbar() {
  const { profile } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE_CINEMATIC }}
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#9FB2D9]/14 bg-[#1C2440]/94 py-3.5 md:bg-[#1C2440]/82 md:backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent py-6'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-8 px-6 md:px-10">
          {/* Zone 1: Single-line display wordmark */}
          <a
            href="#top"
            className="font-display shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-[#F8F6F2] transition-colors hover:text-[#E8900A]"
          >
            {profile.wordmark}
          </a>

          {/* Zone 2: Concise single-line nav links with gliding active indicator */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  data-active={isActive}
                  className={`nav-link-underline relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#F8F6F2]'
                      : 'text-[#9FB2D9] hover:text-[#F8F6F2]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navActiveRail"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-x-0 -bottom-1 h-[1.5px] bg-gradient-to-r from-[#E8900A] to-[#6E9BE0]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single magnetic primary action (plus mobile menu toggle) */}
          <div className="flex shrink-0 items-center">
            <div className="hidden md:block">
              <Magnetic strength={0.2}>
                <a
                  href="#contact"
                  className="btn-primary-tactile inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Magnetic>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#9FB2D9]/20 bg-[#232D52]/90 text-[#F8F6F2] transition-colors active:scale-95 hover:border-[#6E9BE0]/45 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Hairline scroll-progress bar along header bottom edge */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-gradient-to-r from-[#E8900A] via-[#F5B041] to-[#6E9BE0] transition-opacity duration-300 ${
            scrolled ? 'opacity-90' : 'opacity-0'
          }`}
        />
      </motion.header>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
            className="fixed inset-x-4 top-20 z-40 rounded-2xl border border-[#9FB2D9]/18 bg-[#232D52]/[0.98] p-6 shadow-2xl md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item, idx) => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.05,
                    ease: EASE_CINEMATIC,
                  }}
                  onClick={() => setMobileOpen(false)}
                  className="font-display rounded-xl px-3 py-3 text-xl font-bold text-[#F8F6F2] transition-colors hover:bg-[#1C2440]/60 hover:text-[#E8900A]"
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>
            <div className="mt-5 border-t border-[#9FB2D9]/14 pt-5">
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="btn-primary-tactile flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <span>Start a project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
