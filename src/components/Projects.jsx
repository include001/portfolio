import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ExternalLink,
  Layers,
  X,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  FileEdit,
  BookOpen,
} from 'lucide-react';
import { GitHubIcon } from './SocialIcons';
import { usePortfolio } from '../context/PortfolioContext';
import { motionConfig } from '../config/motionConfig';
import SectionHeading from './SectionHeading';
import GitHubShowcase from './GitHubShowcase';

function StatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Completed
      </span>
    );
  }
  if (status === 'In Development') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/45 bg-violet-500/15 px-3 py-1 font-mono text-[11px] font-medium text-violet-200">
        <Clock className="h-3.5 w-3.5 text-violet-300" />
        In Development
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-500/35 bg-slate-500/10 px-3 py-1 font-mono text-[11px] font-medium text-slate-300">
      <FileEdit className="h-3.5 w-3.5 text-slate-400" />
      {status}
    </span>
  );
}

function ProjectCard({ project, index, onSelect }) {
  const shouldReduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const maxTilt = motionConfig.sections.cardTiltMaxDeg;
    setTilt({
      rotateX: Number((-y * maxTilt).toFixed(2)),
      rotateY: Number((x * maxTilt).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });
  const caseStudySlug = project.slug || project.id;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.18), ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={
        shouldReduceMotion
          ? undefined
          : {
              transformPerspective: 1100,
              transform: `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              transition: 'transform 0.2s ease-out',
            }
      }
      className={`glass-panel glass-panel-hover group flex flex-col overflow-hidden rounded-3xl ${
        project.featured ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
      } ${
        project.status === 'In Development'
          ? 'border-violet-500/20'
          : project.status === 'Completed'
          ? 'border-emerald-500/15'
          : ''
      }`}
    >
      {/* Image / Visual Preview */}
      <div
        className={`relative overflow-hidden bg-[#090d18] ${
          project.featured ? 'lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:h-full' : 'aspect-[16/10]'
        }`}
      >
        <motion.img
          src={project.image}
          alt={`${project.title} preview`}
          loading="lazy"
          className="h-full w-full object-contain p-2 transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#090c16]/85 via-[#090c16]/25 to-transparent"
          aria-hidden="true"
        />
        {project.screenshots?.length > 0 && (
          <span className="absolute right-3.5 bottom-3.5 rounded-full border border-white/15 bg-[#090c16]/95 px-2.5 py-1 font-mono text-[10px] text-sky-200 backdrop-blur-md">
            +{project.screenshots.length} Screenshots
          </span>
        )}
      </div>

      {/* Content */}
      <div
        className={`flex flex-1 flex-col justify-between p-6 sm:p-8 ${
          project.featured ? 'lg:col-span-6' : ''
        }`}
      >
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            {project.category && (
              <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300">
                {project.category}
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl font-bold text-white transition-colors group-hover:text-sky-300">
              {project.title}
            </h3>
            <button
              type="button"
              onClick={() => onSelect(project)}
              aria-label={`Open quick preview for ${project.title}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all hover:border-sky-400/50 hover:bg-blue-500/15 hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {project.shortDescription}
          </p>

          {/* Key highlights preview */}
          {project.highlights?.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {project.highlights.slice(0, 2).map((h) => (
                <li key={h} className="flex items-start gap-2 text-xs text-slate-400">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Deployment architecture info when available */}
          {project.deployment && (
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-mono text-slate-300">
              {project.deployment.frontend && (
                <span className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1">
                  Frontend: {project.deployment.frontend}
                </span>
              )}
              {project.deployment.backend && (
                <span className="rounded-lg border border-violet-500/25 bg-violet-500/10 px-2.5 py-1">
                  Backend: {project.deployment.backend}
                </span>
              )}
            </div>
          )}

          {/* Tech tags */}
          {project.technologies?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
          <Link
            to={`/projects/${caseStudySlug}`}
            className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-blue-500/25 hover:text-sky-200"
          >
            <BookOpen className="h-3.5 w-3.5 text-sky-400" />
            <span>Case Study</span>
          </Link>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 transition-all hover:border-sky-400/50 hover:text-white"
          >
            <Layers className="h-3.5 w-3.5 text-violet-300" />
            <span>Quick View</span>
          </button>

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 transition-all hover:border-sky-400/50 hover:text-white"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          )}

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:opacity-95"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Live Demo</span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const { projects, loading } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const filteredProjects =
    statusFilter === 'All'
      ? projects
      : projects.filter((p) => p.status === statusFilter);

  return (
    <section id="projects" className="perspective-1200 relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Featured Work"
          title="Projects & Case Studies."
          description="Full-stack web applications and active development builds — clearly separating completed work from works in progress."
        />

        {/* Status filter pills */}
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter projects by status"
        >
          {['All', 'Completed', 'In Development'].map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all ${
                  active
                    ? 'border border-sky-400/50 bg-gradient-to-r from-blue-500/25 to-violet-500/25 text-white shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                    : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                {tab === 'All' ? 'All Projects' : tab}
              </button>
            );
          })}
        </div>

        {loading && projects.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-slate-400">
            Loading projects...
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-slate-400">
            No projects match this filter yet.
          </div>
        ) : (
          <div className="grid gap-7 lg:grid-cols-2">
            {filteredProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={idx}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        )}

        {/* Live GitHub Profile & Repository Showcase */}
        <GitHubShowcase />
      </div>

      {/* Project Detail Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0a0d18] p-6 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedProject.status} />
                {selectedProject.category && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300">
                    {selectedProject.category}
                  </span>
                )}
              </div>

              <h3
                id="project-modal-title"
                className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl"
              >
                {selectedProject.title}
              </h3>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#070910] p-2">
                <img
                  src={selectedProject.image}
                  alt={`${selectedProject.title} preview`}
                  className="h-56 w-full object-contain sm:h-64"
                />
              </div>

              {/* Additional Screenshots */}
              {selectedProject.screenshots?.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedProject.screenshots.map((shot, sIdx) => (
                    <a
                      key={shot.url + sIdx}
                      href={shot.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="overflow-hidden rounded-xl border border-white/10 bg-[#070910] p-1"
                    >
                      <img
                        src={shot.url}
                        alt={`${selectedProject.title} screenshot ${sIdx + 1}`}
                        className="h-24 w-full object-contain transition-transform duration-300 hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              )}

              <p className="mt-6 text-sm leading-relaxed text-slate-300 sm:text-base">
                {selectedProject.fullDescription || selectedProject.shortDescription}
              </p>

              {selectedProject.deployment && (
                <div className="mt-5 rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-4">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-sky-300">
                    Deployment Architecture
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-200">
                    {selectedProject.deployment.frontend && (
                      <span>Frontend: {selectedProject.deployment.frontend}</span>
                    )}
                    {selectedProject.deployment.backend && (
                      <span>Backend: {selectedProject.deployment.backend}</span>
                    )}
                  </div>
                </div>
              )}

              {selectedProject.highlights?.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    Project Highlights
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {selectedProject.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-slate-300"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedProject.technologies?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 font-mono text-xs text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                <Link
                  to={`/projects/${selectedProject.slug || selectedProject.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500/25"
                >
                  <BookOpen className="h-4 w-4 text-sky-400" />
                  <span>Full Case Study</span>
                </Link>

                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:border-sky-400/50"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>View on GitHub</span>
                  </a>
                )}

                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Open Live Demo</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="ml-auto rounded-full px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
