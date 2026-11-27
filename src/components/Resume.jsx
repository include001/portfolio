import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { motionConfig } from '../config/motionConfig';
import {
  Download,
  FileText,
  GraduationCap,
  Code2,
  FolderGit2,
  X,
  ExternalLink,
  CalendarClock,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import SectionHeading from './SectionHeading';

export default function Resume() {
  const { profile, skillCategories, projects } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState('pdf'); // 'pdf' | 'formatted'

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewOpen]);

  const updatedLabel = profile.resumeUpdatedAt
    ? new Date(profile.resumeUpdatedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : profile.isResumePlaceholder
    ? 'Default resume template active'
    : 'Synced with latest upload';

  return (
    <section id="resume" className="perspective-1200 relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Curriculum Vitae"
          title="Resume & Snapshot."
          description="A concise recruiter-friendly overview of my education, technical stack, and projects, paired with an interactive preview and downloadable PDF."
        />

        <motion.div
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: motionConfig.sections.revealDistanceY,
                  scale: 0.96,
                  rotateX: 5,
                }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: motionConfig.sections.revealDuration, ease: [0.22, 1, 0.36, 1] }}
          style={
            shouldReduceMotion
              ? undefined
              : { transformPerspective: motionConfig.sections.desktopPerspective }
          }
          className="glass-panel rounded-3xl p-6 sm:p-10"
        >
          {/* Top action bar */}
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-center">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
                {profile.title}
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                {profile.name}
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                {profile.education.degree} &middot;{' '}
                <a
                  href={profile.education.institutionUrl || 'https://ddugu.ac.in/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 transition-colors hover:text-sky-300 hover:underline"
                >
                  {profile.education.institution}
                </a>
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                <CalendarClock className="h-3.5 w-3.5 text-sky-400" />
                <span>Resume status: {updatedLabel}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPreviewMode('pdf');
                  setPreviewOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-100 transition-all hover:border-sky-400/50 hover:bg-blue-500/15"
              >
                <FileText className="h-4 w-4 text-sky-400" />
                <span>View Resume</span>
              </button>

              <a
                href={profile.resumeUrl}
                download={profile.resumeFileName}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(59,130,246,0.65)] transition-all hover:-translate-y-0.5"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>

          {/* Structured Resume Content */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Summary + Education */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
                <h4 className="font-mono text-xs uppercase tracking-wider text-sky-300">
                  Professional Summary
                </h4>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {profile.aboutMe}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {profile.careerGoal}
                </p>
              </div>

              <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet-300">
                  <GraduationCap className="h-4 w-4" />
                  <span>Education</span>
                </div>
                <p className="mt-3 font-display text-base font-bold text-white">
                  {profile.education.degree}
                </p>
                <a
                  href={profile.education.institutionUrl || 'https://ddugu.ac.in/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-slate-300 transition-colors hover:text-sky-300"
                >
                  <span>{profile.education.institution}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                </a>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  {profile.education.status}
                </p>
              </div>
            </div>

            {/* Technical Skills + Projects */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-300">
                  <Code2 className="h-4 w-4" />
                  <span>Technical Skills</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {skillCategories.map((cat) => (
                    <div key={cat.id} className="rounded-xl border border-white/6 bg-[#080b14]/70 p-3.5">
                      <p className="font-display text-xs font-semibold text-white">
                        {cat.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {cat.skills.map((s) => s.name).join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet-300">
                  <FolderGit2 className="h-4 w-4" />
                  <span>Projects</span>
                </div>
                <ul className="mt-3 space-y-3">
                  {projects.map((proj) => (
                    <li
                      key={proj.id}
                      className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/6 pb-2.5 last:border-none last:pb-0"
                    >
                      <div>
                        <span className="font-display text-sm font-semibold text-white">
                          {proj.title}
                        </span>
                        <p className="text-xs text-slate-400">{proj.shortDescription}</p>
                      </div>
                      <span className="font-mono text-[11px] text-sky-300">
                        {proj.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* View Resume Modal (PDF + Formatted Mobile-Friendly Fallback) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {previewOpen && (
              <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewOpen(false)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel relative flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#090c16] p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h3 id="resume-modal-title" className="font-display text-lg font-bold text-white">
                    Resume — {profile.name}
                  </h3>
                  <div className="flex rounded-full border border-white/10 bg-white/[0.04] p-0.5 text-[11px] font-mono">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('pdf')}
                      className={`rounded-full px-3 py-1 transition-colors ${
                        previewMode === 'pdf' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      PDF View
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('formatted')}
                      className={`rounded-full px-3 py-1 transition-colors ${
                        previewMode === 'formatted' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Summary View
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Open PDF Tab</span>
                  </a>
                  <a
                    href={profile.resumeUrl}
                    download={profile.resumeFileName}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    aria-label="Close resume preview"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {previewMode === 'pdf' ? (
                <div className="flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#05070d]">
                  <object
                    data={profile.resumeUrl}
                    type="application/pdf"
                    aria-label="Raj Kumar Verma Resume PDF"
                    className="h-full w-full"
                  >
                    <div className="h-full overflow-y-auto bg-[#070912] p-6 space-y-5 text-sm">
                      <div className="border-b border-white/10 pb-4">
                        <h4 className="font-display text-2xl font-bold text-white">{profile.name}</h4>
                        <p className="text-sky-400">{profile.title}</p>
                        <p className="mt-1 font-mono text-xs text-slate-400">
                          {profile.email} &middot; {profile.location}
                        </p>
                      </div>
                      <div>
                        <h5 className="font-mono text-xs uppercase tracking-wider text-sky-300">Summary</h5>
                        <p className="mt-1.5 text-slate-300 leading-relaxed">{profile.aboutMe}</p>
                        <p className="mt-1.5 text-slate-400">{profile.careerGoal}</p>
                      </div>
                      <div>
                        <h5 className="font-mono text-xs uppercase tracking-wider text-violet-300">Education</h5>
                        <p className="mt-1.5 font-semibold text-white">{profile.education.degree}</p>
                        <p className="text-slate-300">{profile.education.institution} — {profile.education.status}</p>
                      </div>
                      <div>
                        <h5 className="font-mono text-xs uppercase tracking-wider text-sky-300">Technical Skills</h5>
                        <ul className="mt-2 space-y-1.5 text-slate-300">
                          {skillCategories.map((cat) => (
                            <li key={cat.id}>
                              <span className="font-semibold text-white">{cat.title}: </span>
                              {cat.skills.map((s) => s.name).join(', ')}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-mono text-xs uppercase tracking-wider text-violet-300">Projects</h5>
                        <ul className="mt-2 space-y-2 text-slate-300">
                          {projects.map((p) => (
                            <li key={p.id}>
                              <span className="font-semibold text-white">{p.title}</span> ({p.status}) — {p.shortDescription}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </object>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto rounded-2xl border border-white/10 bg-[#070912] p-6 space-y-5 text-sm">
                  <div className="border-b border-white/10 pb-4">
                    <h4 className="font-display text-2xl font-bold text-white">{profile.name}</h4>
                    <p className="text-sky-400">{profile.title}</p>
                    <p className="mt-1 font-mono text-xs text-slate-400">
                      {profile.email} &middot; {profile.location}
                    </p>
                  </div>
                  <div>
                    <h5 className="font-mono text-xs uppercase tracking-wider text-sky-300">Summary</h5>
                    <p className="mt-1.5 text-slate-300 leading-relaxed">{profile.aboutMe}</p>
                    <p className="mt-1.5 text-slate-400">{profile.careerGoal}</p>
                  </div>
                  <div>
                    <h5 className="font-mono text-xs uppercase tracking-wider text-violet-300">Education</h5>
                    <p className="mt-1.5 font-semibold text-white">{profile.education.degree}</p>
                    <p className="text-slate-300">{profile.education.institution} — {profile.education.status}</p>
                  </div>
                  <div>
                    <h5 className="font-mono text-xs uppercase tracking-wider text-sky-300">Technical Skills</h5>
                    <ul className="mt-2 space-y-1.5 text-slate-300">
                      {skillCategories.map((cat) => (
                        <li key={cat.id}>
                          <span className="font-semibold text-white">{cat.title}: </span>
                          {cat.skills.map((s) => s.name).join(', ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-mono text-xs uppercase tracking-wider text-violet-300">Projects</h5>
                    <ul className="mt-2 space-y-2 text-slate-300">
                      {projects.map((p) => (
                        <li key={p.id}>
                          <span className="font-semibold text-white">{p.title}</span> ({p.status}) — {p.shortDescription}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
