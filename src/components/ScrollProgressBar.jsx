import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';

/**
 * Subtle top scroll-progress bar providing tactile feedback across sections.
 */
export default function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-sky-400 via-blue-500 to-violet-500 shadow-[0_0_12px_rgba(56,189,248,0.65)]"
      aria-hidden="true"
    />
  );
}
