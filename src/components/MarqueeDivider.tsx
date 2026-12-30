import { motion } from 'framer-motion';

const ITEMS = [
  'Product Design',
  'Interactive Web',
  'Motion Systems',
  'Frontend Engineering',
  'Mobile Experiences',
  'Brand Direction',
];

export function MarqueeDivider() {
  const row = [...ITEMS, ...ITEMS];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-[#9FB2D9]/12 bg-[#1C2440]/80 py-5 md:bg-[#1C2440]/55 md:py-6 md:backdrop-blur-sm"
    >
      {/* Edge fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#1C2440] to-transparent md:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#1C2440] to-transparent md:w-32" />

      <motion.div
        className="flex w-max items-center gap-10 will-change-transform md:gap-14"
        animate={{ x: ['0%', '-50%'] }}
        transition={{
          duration: 34,
          ease: 'linear',
          repeat: Infinity,
        }}
      >
        {row.map((label, idx) => (
          <div
            key={`${label}-${idx}`}
            className="flex shrink-0 items-center gap-10 md:gap-14"
          >
            <span className="font-display whitespace-nowrap text-lg font-extrabold tracking-tight text-[#9FB2D9]/70 md:text-2xl">
              {label}
            </span>
            <span className="text-lg font-medium text-[#E8900A]/65 md:text-2xl">
              ·
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
