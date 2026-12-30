import { motion, useScroll, useTransform } from 'framer-motion';

export function AmbientBackdrop() {
  const { scrollYProgress } = useScroll();

  const amberY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const blueTopY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const blueMidY = useTransform(scrollYProgress, [0, 1], ['10%', '-24%']);
  const amberBottomY = useTransform(scrollYProgress, [0, 1], ['0%', '-16%']);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#1C2440]"
    >
      {/* Subtle architectural gradient mesh base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_15%_0%,rgba(110,155,224,0.11),transparent_60%),radial-gradient(ellipse_70%_55%_at_92%_100%,rgba(232,144,10,0.09),transparent_62%)]" />

      {/* Parallax ambient glow — top right blue */}
      <motion.div
        style={{ y: blueTopY }}
        className="absolute -right-40 -top-36 h-[34rem] w-[34rem] rounded-full bg-[#6E9BE0]/[0.11] blur-[140px] will-change-transform md:h-[46rem] md:w-[46rem]"
      />

      {/* Parallax ambient glow — upper left warm amber */}
      <motion.div
        style={{ y: amberY }}
        className="absolute -left-48 top-[24vh] h-[28rem] w-[28rem] rounded-full bg-[#E8900A]/[0.08] blur-[150px] will-change-transform md:h-[40rem] md:w-[40rem]"
      />

      {/* Parallax ambient glow — mid-right cool blue */}
      <motion.div
        style={{ y: blueMidY }}
        className="absolute right-[-12%] top-[56vh] h-[30rem] w-[30rem] rounded-full bg-[#6E9BE0]/[0.09] blur-[160px] will-change-transform md:h-[42rem] md:w-[42rem]"
      />

      {/* Parallax ambient glow — lower-left amber */}
      <motion.div
        style={{ y: amberBottomY }}
        className="absolute -bottom-44 left-[12%] h-[26rem] w-[32rem] rounded-full bg-[#E8900A]/[0.08] blur-[150px] will-change-transform"
      />

      {/* Subtle tactile grain */}
      <div className="bg-grain absolute inset-0 mix-blend-overlay" />
    </div>
  );
}
