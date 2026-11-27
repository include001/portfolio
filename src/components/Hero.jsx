import { lazy, Suspense, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Download, ChevronDown, Sparkles, ArrowUpRight } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './SocialIcons';
import { usePortfolio } from '../context/PortfolioContext';
import ProfileFrame from './ProfileFrame';

const HeroCanvas = lazy(() => import('./HeroCanvas'));

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Hero() {
  const { profile } = usePortfolio();
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Subtle scroll parallax for Hero text (portrait slot stays rock-steady for exact shared-element measurement)
  const textY = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const scrollToProjects = (e) => {
    e.preventDefault();
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToAbout = (e) => {
    e.preventDefault();
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="perspective-1200 relative flex min-h-screen items-center overflow-hidden pt-24 pb-24 sm:pt-28 sm:pb-24"
    >
      {/* Interactive 3D Three.js geometric background (lazy-loaded for fast FCP) */}
      <Suspense fallback={null}>
        <HeroCanvas />
      </Suspense>

      {/* Moving subtle gradient glow behind hero content */}
      <div
        className="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-blue-600/15 blur-[130px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 bottom-1/4 h-96 w-96 rounded-full bg-violet-600/15 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Typography & CTAs with scroll depth */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: textY, opacity: textOpacity }}
            className="order-2 relative z-20 lg:order-1 lg:col-span-7"
          >
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col items-start"
            >
              {/* Status & Role Badges */}
              <motion.div
                variants={itemVariants}
                className="mb-5 flex flex-wrap items-center gap-2.5"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-medium tracking-wide text-emerald-300 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Open to Internships
                </span>

                <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1.5 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                  <span className="font-mono text-xs tracking-wide text-sky-200">
                    {profile.title}
                  </span>
                </span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-[4.35rem] lg:leading-[1.04]"
              >
                <span className="mb-2 block font-sans text-lg font-medium tracking-wide text-slate-300 sm:text-xl">
                  Hello, I&apos;m
                </span>
                <span className="gradient-text">{profile.name}</span>
              </motion.h1>

              <motion.div variants={itemVariants} className="mt-4 flex flex-wrap items-center gap-3">
                <span className="font-display text-xl font-semibold text-sky-400 sm:text-2xl">
                  {profile.heroRole}
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
                <span className="text-lg font-medium text-slate-300 sm:text-xl">
                  {profile.heroSubtitle}
                </span>
              </motion.div>

              <motion.p
                variants={itemVariants}
                className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
              >
                {profile.heroIntro}
              </motion.p>

              {/* Primary CTAs */}
              <motion.div
                variants={itemVariants}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <a
                  href="#projects"
                  onClick={scrollToProjects}
                  className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_38px_-10px_rgba(59,130,246,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_42px_-8px_rgba(139,92,246,0.7)]"
                >
                  <span>Explore My Work</span>
                  <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>

                <a
                  href={profile.resumeUrl}
                  download={profile.resumeFileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel inline-flex items-center gap-2.5 rounded-full border border-sky-400/25 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-400/60 hover:bg-blue-500/15"
                >
                  <Download className="h-4 w-4 text-sky-400" />
                  <span>Download Resume</span>
                </a>
              </motion.div>

              {/* Prominent Social Links & University strip */}
              <motion.div
                variants={itemVariants}
                className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6"
              >
                {profile.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-100 transition-all hover:border-sky-400/50 hover:bg-blue-500/15 hover:text-white"
                  >
                    <GitHubIcon className="h-4 w-4 text-sky-300" />
                    <span>GitHub Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                )}

                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-100 transition-all hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white"
                  >
                    <LinkedInIcon className="h-4 w-4 text-violet-300" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                )}

                {profile.instagram && (
                  <a
                    href={profile.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-100 transition-all hover:border-sky-400/50 hover:bg-blue-500/15 hover:text-white"
                  >
                    <InstagramIcon className="h-4 w-4 text-sky-300" />
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                )}

                <span className="font-mono text-xs text-slate-400 sm:ml-2">
                  <a
                    href={profile.education.institutionUrl || 'https://ddugu.ac.in/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 transition-colors hover:text-sky-300 hover:underline"
                  >
                    {profile.education.institution}
                  </a>{' '}
                  &middot; {profile.location}
                </span>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right column: Shared Portrait Hero Anchor Slot */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end"
          >
            <ProfileFrame variant="hero" showBadge />
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator at bottom */}
      <motion.a
        href="#about"
        onClick={scrollToAbout}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 text-xs font-mono uppercase tracking-[0.2em] text-slate-400 transition-colors hover:text-sky-300"
      >
        <span>Scroll</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-4 w-4 text-sky-400" />
        </motion.span>
      </motion.a>
    </section>
  );
}
