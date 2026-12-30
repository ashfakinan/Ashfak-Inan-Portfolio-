import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
} from 'framer-motion';

export const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_SNAPPY: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle magnetic pull on fine-pointer desktops.
 * Gracefully renders static wrapper on touch and reduced-motion devices.
 */
export function Magnetic({
  children,
  className = '',
  strength = 0.24,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const smoothY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(pointer.matches && !reduced.matches);
    update();
    pointer.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      pointer.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    x.set(relX * strength);
    y.set(relY * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={enabled ? { x: smoothX, y: smoothY } : undefined}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface MaskedLineProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'span' | 'div';
  immediate?: boolean;
}

/**
 * Slides text cleanly upward out of an overflow mask for editorial entrance polish.
 */
export function MaskedReveal({
  children,
  delay = 0,
  className = '',
  immediate = false,
}: MaskedLineProps) {
  const maskRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(maskRef, { once: true, amount: 'some' });
  const visible = immediate || inView;

  return (
    <span
      ref={maskRef}
      className={`inline-block overflow-hidden align-bottom ${className}`}
    >
      <motion.span
        className="inline-block will-change-transform"
        initial={{ y: '108%', opacity: 0 }}
        animate={visible ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
        transition={{ duration: 0.78, delay, ease: EASE_CINEMATIC }}
      >
        {children}
      </motion.span>
    </span>
  );
}

interface AnimatedCounterProps {
  value: string;
  className?: string;
}

/**
 * Parses numeric prefix/suffix (e.g. "4+", "24", "100%", "62%", "+54%", "3.1×")
 * and animates smoothly from 0 on first viewport entry.
 */
export function AnimatedCounter({ value, className = '' }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  const match = value.match(/^([^\d.-]*)(\d+(?:\.\d+)?)(.*)$/);
  const prefix = match?.[1] ?? '';
  const numericTarget = match ? parseFloat(match[2]) : null;
  const suffix = match?.[3] ?? '';
  const decimals = match?.[2]?.includes('.') ? match[2].split('.')[1].length : 0;

  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || numericTarget === null || numericTarget === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, numericTarget, {
      duration: 1.25,
      ease: EASE_CINEMATIC,
      onUpdate: (latest) => {
        setDisplay(`${prefix}${latest.toFixed(decimals)}${suffix}`);
      },
    });
    return () => controls.stop();
  }, [inView, numericTarget, prefix, suffix, decimals, value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
}
