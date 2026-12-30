import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export function AmbientBackdrop() {
  const { scrollYProgress } = useScroll();
  const [enableParallax, setEnableParallax] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnableParallax(mq.matches && !reduced.matches);
    update();
    mq.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  const amberY = useTransform(scrollYProgress, [0, 1], ['0%', '-16%']);
  const blueTopY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const blueMidY = useTransform(scrollYProgress, [0, 1], ['6%', '-20%']);
  const amberBottomY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#1C2440]"
    >
      {/* Lightweight architectural gradient mesh (zero blur GPU cost on mobile) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_15%_0%,rgba(110,155,224,0.12),transparent_62%),radial-gradient(ellipse_75%_55%_at_92%_100%,rgba(232,144,10,0.1),transparent_62%),radial-gradient(ellipse_60%_45%_at_85%_35%,rgba(110,155,224,0.08),transparent_65%),radial-gradient(ellipse_55%_40%_at_10%_65%,rgba(232,144,10,0.07),transparent_68%)]" />

      {/* Desktop-only GPU-friendly radial parallax glows (no heavy blur filter) */}
      {enableParallax && (
        <>
          <motion.div
            style={{ y: blueTopY }}
            className="absolute -right-40 -top-36 h-[52rem] w-[52rem] bg-[radial-gradient(circle,rgba(110,155,224,0.16)_0%,rgba(110,155,224,0.05)_38%,transparent_70%)] will-change-transform"
          />
          <motion.div
            style={{ y: amberY }}
            className="absolute -left-48 top-[24vh] h-[48rem] w-[48rem] bg-[radial-gradient(circle,rgba(232,144,10,0.13)_0%,rgba(232,144,10,0.04)_40%,transparent_70%)] will-change-transform"
          />
          <motion.div
            style={{ y: blueMidY }}
            className="absolute right-[-12%] top-[56vh] h-[50rem] w-[50rem] bg-[radial-gradient(circle,rgba(110,155,224,0.13)_0%,rgba(110,155,224,0.03)_42%,transparent_70%)] will-change-transform"
          />
          <motion.div
            style={{ y: amberBottomY }}
            className="absolute -bottom-44 left-[12%] h-[42rem] w-[46rem] bg-[radial-gradient(ellipse,rgba(232,144,10,0.12)_0%,rgba(232,144,10,0.03)_44%,transparent_72%)] will-change-transform"
          />
        </>
      )}

      {/* Subtle tactile grain (desktop only to keep mobile scrolling silky smooth) */}
      <div className="bg-grain hidden absolute inset-0 mix-blend-overlay md:block" />
    </div>
  );
}
