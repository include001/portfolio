import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { profile as defaultProfile } from '../data/profile';

/**
 * Brief cinematic intro overlay that fades out automatically.
 * Disabled immediately when `prefers-reduced-motion` is enabled.
 */
export default function PageLoader({ onComplete }) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (shouldReduceMotion) {
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 850);

    return () => clearTimeout(timer);
  }, [shouldReduceMotion, onComplete]);

  const showOverlay = visible && !shouldReduceMotion;

  return (
    <AnimatePresence>
      {showOverlay && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06070b]"
          aria-label="Loading portfolio"
          role="status"
        >
          <div className="relative flex flex-col items-center gap-5">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-blue-500/30 bg-[#0c101d] shadow-[0_0_40px_rgba(59,130,246,0.22)]"
            >
              <span className="font-display text-2xl font-bold tracking-wider gradient-text-accent">
                {defaultProfile.initials}
              </span>
              <span className="absolute -inset-1 rounded-2xl border border-violet-500/20 blur-[1px]" />
            </motion.div>

            <div className="h-1 w-44 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-sky-400 via-blue-500 to-violet-500"
              />
            </div>

            <p className="font-mono text-xs uppercase tracking-[0.25em] text-slate-400">
              {defaultProfile.name}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
