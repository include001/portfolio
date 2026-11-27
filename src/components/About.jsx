import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraduationCap, Compass, Code, MapPin, Target, Briefcase, Layers, ExternalLink } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import SectionHeading from './SectionHeading';
import ProfileFrame from './ProfileFrame';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const { profile } = usePortfolio();
  const sectionRef = useRef(null);
  const timelineRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const timelineEl = timelineRef.current;
    if (!sectionEl || !timelineEl || shouldReduceMotion) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      // Staggered text & education entrance (keep the portrait slot's Y/scale deterministic for shared-element landing)
      gsap.from('.about-stagger-reveal', {
        opacity: 0,
        y: 26,
        rotateX: 6,
        transformPerspective: 1100,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.journey-item', {
        opacity: 0,
        x: -24,
        rotateX: 10,
        transformPerspective: 900,
        duration: 0.6,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: timelineEl,
          start: 'top 80%',
          once: true,
        },
      });
    });

    mm.add('(max-width: 767px)', () => {
      // Lightweight reveal on mobile
      gsap.from('.journey-item', {
        opacity: 0,
        y: 16,
        duration: 0.45,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: timelineEl,
          start: 'top 85%',
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, [shouldReduceMotion]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="perspective-1200 relative overflow-hidden py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative z-20">
          <SectionHeading
            eyebrow="About Me"
            title="Recruiter Snapshot & Engineering Mindset."
            description="B.Tech IT student building responsive full-stack web applications and actively developing analytical foundations with Python."
          />
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left editorial profile & education column */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="glass-panel glass-panel-hover rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end lg:flex-col lg:items-start">
                <ProfileFrame
                  src={profile.aboutPhotoUrl}
                  variant="about"
                  showBadge={false}
                />
                <div className="about-stagger-reveal">
                  <h3 className="font-display text-2xl font-bold text-white">{profile.name}</h3>
                  <p className="mt-1 font-mono text-xs uppercase tracking-wider text-sky-400">
                    {profile.title}
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                    <MapPin className="h-4 w-4 text-violet-400" />
                    <span>{profile.location}</span>
                  </p>
                </div>
              </div>

              <p className="mt-6 text-base leading-relaxed text-slate-300">
                {profile.aboutMe}
              </p>

              {/* Recruiter Quick-Facts */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-sky-300">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Target Roles</span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-200">
                    Web Dev Intern / Entry-Level
                  </p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-violet-300">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Primary Stack</span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-200">
                    React &amp; MERN Stack
                  </p>
                </div>
              </div>

              {/* Career Goal */}
              <div className="mt-4 rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-300">
                  <Target className="h-4 w-4 text-sky-400" />
                  <span>Career Objective</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {profile.careerGoal}
                </p>
              </div>
            </div>

            {/* Education Card */}
            <div className="about-stagger-reveal glass-panel glass-panel-hover rounded-3xl p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-violet-300">
                    Education
                  </span>
                  <h4 className="mt-1 font-display text-lg font-bold text-white">
                    {profile.education.degree}
                  </h4>
                  <a
                    href={profile.education.institutionUrl || 'https://ddugu.ac.in/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-sky-300"
                  >
                    <span>{profile.education.institution}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    {profile.education.status}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Approach + Learning Journey Timeline */}
          <div className="flex flex-col gap-8 lg:col-span-7">
            {/* Development Approach */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="about-stagger-reveal glass-panel rounded-3xl p-6 sm:p-8"
            >
              <div className="mb-6 flex items-center gap-2.5">
                <Code className="h-5 w-5 text-sky-400" />
                <h3 className="font-display text-xl font-bold text-white">
                  Engineering Approach
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {profile.developmentApproach.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/30"
                  >
                    <h4 className="font-display text-sm font-semibold text-white">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Animated Learning Journey Timeline */}
            <div ref={timelineRef} className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-2.5">
                <Compass className="h-5 w-5 text-violet-400" />
                <h3 className="font-display text-xl font-bold text-white">
                  Learning Timeline
                </h3>
              </div>

              <div className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-px before:bg-gradient-to-b before:from-sky-400/60 before:via-violet-500/50 before:to-transparent">
                {profile.learningJourney.map((step) => {
                  const isBlue = step.accent === 'blue';
                  return (
                    <div key={step.title} className="journey-item relative pl-9">
                      <span
                        className={`absolute top-1.5 left-0 flex h-6 w-6 items-center justify-center rounded-full border bg-[#090b14] ${
                          isBlue
                            ? 'border-sky-400/60 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                            : 'border-violet-400/60 shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isBlue ? 'bg-sky-400' : 'bg-violet-400'
                          }`}
                        />
                      </span>

                      <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 transition-colors hover:border-white/15">
                        <span
                          className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
                            isBlue ? 'text-sky-400' : 'text-violet-300'
                          }`}
                        >
                          {step.phase}
                        </span>
                        <h4 className="mt-1 font-display text-base font-bold text-white">
                          {step.title}
                        </h4>
                        <p className="mt-0.5 font-mono text-xs text-slate-400">
                          {step.subtitle}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
