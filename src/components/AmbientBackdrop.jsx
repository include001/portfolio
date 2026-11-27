import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Subtle mouse-responsive radial gradient spotlight + static ambient depth blobs.
 */
export default function AmbientBackdrop() {
  const shouldReduceMotion = useReducedMotion();
  const [cursor, setCursor] = useState({ x: 50, y: 25 });
  const [isPointerFine] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches
  );

  useEffect(() => {
    if (shouldReduceMotion || !isPointerFine || typeof window === 'undefined') return;

    let rafId = null;
    const handleMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        setCursor({ x, y });
        rafId = null;
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion, isPointerFine]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Subtle architectural grid */}
      <div className="tech-grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_80%_65%_at_50%_15%,#000_60%,transparent_100%)]" />

      {/* Controlled ambient blue & violet atmospheric glow */}
      <div className="absolute -top-40 left-1/4 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-blue-600/12 blur-[140px]" />
      <div className="absolute top-1/3 -right-28 h-[30rem] w-[30rem] rounded-full bg-violet-600/10 blur-[140px]" />
      <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-sky-500/8 blur-[140px]" />

      {/* Mouse-following spotlight on desktop pointer devices */}
      {isPointerFine && !shouldReduceMotion && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(560px circle at ${cursor.x}% ${cursor.y}%, rgba(59, 130, 246, 0.08), rgba(139, 92, 246, 0.04) 40%, transparent 72%)`,
          }}
        />
      )}
    </div>
  );
}
