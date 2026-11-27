import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';

function useIsDesktopPortraitFlight() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

/**
 * Integrated dark-studio portrait anchor slot.
 * On desktop (>= 1024px) with motion enabled, `SharedProfilePortrait` renders the
 * single persistent `<img>` and flies it smoothly between `variant="hero"` and
 * `variant="about"`. On mobile/tablet (< 1024px) or under `prefers-reduced-motion`,
 * renders a clean inline image inside each slot with zero overlap or stuck float.
 */
export default function ProfileFrame({
  src,
  variant = 'hero',
  showBadge = true,
}) {
  const { profile } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktopPortraitFlight();
  const useStaticInline = shouldReduceMotion || !isDesktop;
  const resolvedSrc = src || profile.photoUrl;
  const [failedSrc, setFailedSrc] = useState(null);

  const imgSrc = failedSrc === resolvedSrc ? profile.photoFallback : resolvedSrc;

  const handleImageError = () => {
    if (failedSrc !== resolvedSrc) {
      setFailedSrc(resolvedSrc);
    }
  };

  const isHero = variant === 'hero';

  const containerSize = isHero
    ? 'w-64 sm:w-72 md:w-80 lg:w-[21.5rem] aspect-[4/5]'
    : 'w-44 sm:w-48 lg:w-52 aspect-[4/5] shrink-0';

  return (
    <div className="relative inline-flex flex-col items-center">
      {/* Studio portrait stage anchor */}
      <div
        data-portrait-slot={isHero ? 'hero' : 'about'}
        className={`relative overflow-hidden ${containerSize} ${
          isHero
            ? 'rounded-t-[2rem] rounded-b-2xl'
            : 'rounded-2xl border border-white/[0.07] bg-[#0a0d17]/75 shadow-[0_18px_40px_-22px_rgba(0,0,0,0.85)]'
        }`}
      >
        {/* Subtle muted blue radial studio backlight behind silhouette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isHero
              ? 'radial-gradient(circle at 50% 38%, rgba(56, 189, 248, 0.14) 0%, rgba(37, 99, 235, 0.07) 42%, rgba(6, 7, 11, 0) 74%)'
              : 'radial-gradient(circle at 50% 38%, rgba(56, 189, 248, 0.12) 0%, rgba(37, 99, 235, 0.05) 45%, rgba(10, 13, 23, 0) 75%)',
          }}
          aria-hidden="true"
        />

        {/* Hairline soft top arch accent only in Hero for architectural depth */}
        {isHero && (
          <div
            className="pointer-events-none absolute inset-x-4 top-3 bottom-6 rounded-t-[1.75rem] border-t border-x border-white/[0.07] [mask-image:linear-gradient(to_bottom,black_30%,transparent_90%)]"
            aria-hidden="true"
          />
        )}

        {/* Inline image rendered on mobile/tablet (< 1024px) or when prefers-reduced-motion is active */}
        {useStaticInline ? (
          <img
            src={imgSrc}
            alt={profile.photoAlt || profile.name}
            onError={handleImageError}
            loading="eager"
            className="relative z-10 h-full w-full object-contain object-bottom px-2 pt-3 drop-shadow-[0_18px_28px_rgba(0,0,0,0.72)] [mask-image:linear-gradient(to_bottom,black_78%,transparent_100%)]"
          />
        ) : (
          /* Screen-reader / semantic alt fallback without duplicating visual <img> */
          <span className="sr-only">{profile.photoAlt || profile.name}</span>
        )}

        {/* Subtle bottom fade inside the About card */}
        {!isHero && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-14 bg-gradient-to-t from-[#0a0d17] via-[#0a0d17]/50 to-transparent"
            aria-hidden="true"
          />
        )}
      </div>

      {showBadge && (
        <div className="relative z-30 -mt-3 hidden items-center gap-2 rounded-full border border-white/10 bg-[#0b0e18]/90 px-3.5 py-1 text-[11px] font-mono tracking-wider text-slate-300 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.5)] lg:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>OPEN TO INTERNSHIPS</span>
        </div>
      )}
    </div>
  );
}
