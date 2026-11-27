import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { motionConfig } from '../config/motionConfig';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Single persistent shared-element portrait layer.
 * Physically interpolates the profile photo from the Hero anchor slot
 * (`[data-portrait-slot="hero"]`) into the About anchor slot
 * (`[data-portrait-slot="about"]`) on scroll, reversing smoothly on scroll up.
 * Renders null when `prefers-reduced-motion` is enabled (slots render static fallback).
 */
export default function SharedProfilePortrait() {
  const { profile } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef(null);
  const glowRef = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const imgSrc = failedSrc === profile.photoUrl ? profile.photoFallback : profile.photoUrl;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || !isDesktop) return;

    const stageEl = stageRef.current;
    const glowEl = glowRef.current;
    if (!stageEl) return;

    let rafId = null;
    let currentT = null;

    const measureSlots = () => {
      const heroEl = document.querySelector('[data-portrait-slot="hero"]');
      const aboutEl = document.querySelector('[data-portrait-slot="about"]');
      if (!heroEl || !aboutEl) return null;

      const sy = window.scrollY;
      const hRect = heroEl.getBoundingClientRect();
      const aRect = aboutEl.getBoundingClientRect();

      if (hRect.width === 0 || aRect.width === 0) return null;

      return {
        hero: {
          docX: hRect.left + window.scrollX,
          docY: hRect.top + sy,
          w: hRect.width,
          h: hRect.height,
        },
        about: {
          docX: aRect.left + window.scrollX,
          docY: aRect.top + sy,
          w: aRect.width,
          h: aRect.height,
        },
      };
    };

    const renderFrame = () => {
      rafId = null;
      // Measure live each frame so font/image/reveal height changes never leave stale slot coordinates
      const slots = measureSlots();
      if (!slots) return;

      const { hero, about } = slots;
      const vh = Math.max(window.innerHeight || 800, 1);
      const cfg = motionConfig.sharedPortrait;

      const scrollStart = Math.max(0, hero.docY - Math.round(vh * 0.28));
      const scrollEnd = Math.max(
        scrollStart + 180,
        about.docY - Math.round(vh * cfg.aboutViewportAnchorDesktop)
      );

      const rawT = Math.min(
        Math.max((window.scrollY - scrollStart) / (scrollEnd - scrollStart), 0),
        1
      );

      if (currentT === null || Math.abs(rawT - currentT) < 0.0005) {
        currentT = rawT;
      } else {
        currentT = currentT + (rawT - currentT) * cfg.lerpSmoothing;
        rafId = requestAnimationFrame(renderFrame);
      }

      const eased = easeInOutCubic(currentT);
      const arc = Math.sin(currentT * Math.PI);

      const docX = lerp(hero.docX, about.docX, eased);
      const docY = lerp(hero.docY, about.docY, eased);
      const width = lerp(hero.w, about.w, eased);
      const height = lerp(hero.h, about.h, eased);

      const viewX = docX - window.scrollX;
      const viewY = docY - window.scrollY;

      const rotateY = arc * cfg.arcRotateYDeg;
      const rotateX = arc * cfg.arcRotateXDeg;
      const scale = 1 + arc * cfg.arcScaleBoost;

      // Interpolate border radius smoothly from Hero arch (32px top / 16px bottom) to About card (16px)
      const topRadius = lerp(32, 16, eased);
      const bottomRadius = 16;

      stageEl.style.opacity = '1';
      stageEl.style.width = `${width.toFixed(2)}px`;
      stageEl.style.height = `${height.toFixed(2)}px`;
      stageEl.style.borderRadius = `${topRadius.toFixed(1)}px ${topRadius.toFixed(
        1
      )}px ${bottomRadius}px ${bottomRadius}px`;
      stageEl.style.transform = `translate3d(${viewX.toFixed(2)}px, ${viewY.toFixed(
        2
      )}px, 0) perspective(1100px) rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(
        2
      )}deg) scale(${scale.toFixed(4)})`;

      if (glowEl) {
        glowEl.style.opacity = (arc * 0.85).toFixed(3);
      }
    };

    const scheduleRender = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handleScroll = () => {
      scheduleRender();
    };

    const handleResize = () => {
      currentT = null;
      scheduleRender();
    };

    const resizeObserver = new ResizeObserver(() => {
      scheduleRender();
    });
    resizeObserver.observe(document.body);

    renderFrame();
    const settleTimer1 = setTimeout(scheduleRender, 250);
    const settleTimer2 = setTimeout(scheduleRender, 900);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(settleTimer1);
      clearTimeout(settleTimer2);
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [shouldReduceMotion, isDesktop, profile.photoUrl]);

  if (shouldReduceMotion || !isDesktop) {
    return null;
  }

  return (
    <div
      ref={stageRef}
      style={{ opacity: 0, willChange: 'transform, width, height' }}
      className="pointer-events-none fixed top-0 left-0 z-[15] overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle mid-flight blue ambient aura (0 at rest in Hero & About, peaks smoothly during travel) */}
      <div
        ref={glowRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-2 rounded-full bg-radial from-sky-500/20 via-blue-600/10 to-transparent blur-2xl"
      />

      <img
        src={imgSrc}
        alt=""
        onError={() => {
          if (failedSrc !== profile.photoUrl) {
            setFailedSrc(profile.photoUrl);
          }
        }}
        loading="eager"
        className="relative z-10 h-full w-full object-contain object-bottom px-2 pt-3 drop-shadow-[0_18px_28px_rgba(0,0,0,0.72)] [mask-image:linear-gradient(to_bottom,black_78%,transparent_100%)]"
      />
    </div>
  );
}
