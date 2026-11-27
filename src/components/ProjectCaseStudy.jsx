import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileEdit,
  Layers,
  Server,
} from 'lucide-react';
import { GitHubIcon } from './SocialIcons';
import { usePortfolio } from '../context/PortfolioContext';
import Navbar from './Navbar';
import Footer from './Footer';
import AmbientBackdrop from './AmbientBackdrop';

export default function ProjectCaseStudy() {
  const { slug } = useParams();
  const { projects, loading } = usePortfolio();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const project = projects.find(
    (p) => p.slug === slug || p.id === slug || p._id === slug
  );

  return (
    <div className="relative min-h-screen bg-[#06070b] text-slate-100">
      <AmbientBackdrop />
      <Navbar />

      <main className="mx-auto max-w-5xl px-5 pt-28 pb-24 sm:px-8">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Projects</span>
        </Link>

        {loading && !project ? (
          <div className="glass-panel mt-8 rounded-3xl p-12 text-center text-sm text-slate-400">
            Loading project case study...
          </div>
        ) : !project ? (
          <div className="glass-panel mt-8 rounded-3xl p-12 text-center">
            <h1 className="font-display text-2xl font-bold text-white">Project Not Found</h1>
            <p className="mt-2 text-sm text-slate-400">
              The requested project case study does not exist or is unpublished.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-8 space-y-8"
          >
            {/* Header */}
            <div className="glass-panel rounded-3xl p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-medium ${
                    project.status === 'Completed'
                      ? 'border border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : project.status === 'In Development'
                      ? 'border border-violet-400/40 bg-violet-500/15 text-violet-200'
                      : 'border border-slate-500/35 bg-slate-500/10 text-slate-300'
                  }`}
                >
                  {project.status === 'Completed' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : project.status === 'In Development' ? (
                    <Clock className="h-3.5 w-3.5" />
                  ) : (
                    <FileEdit className="h-3.5 w-3.5" />
                  )}
                  {project.status}
                </span>

                {project.category && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-300">
                    {project.category}
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-5xl">
                {project.title}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                {project.shortDescription}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-sky-400/50"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>View Source Code</span>
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Open Live Demo</span>
                  </a>
                )}
              </div>
            </div>

            {/* Hero Preview Image */}
            <div className="glass-panel overflow-hidden rounded-3xl bg-[#070a12] p-3">
              <img
                src={project.image}
                alt={`${project.title} preview`}
                className="max-h-[520px] w-full rounded-2xl bg-[#070a12] object-contain"
              />
            </div>

            {/* Details Grid */}
            <div className="grid gap-6 md:grid-cols-12">
              <div className="glass-panel rounded-3xl p-6 sm:p-8 md:col-span-7">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-300">
                  <Layers className="h-4 w-4" />
                  <span>Overview &amp; Scope</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {project.fullDescription || project.shortDescription}
                </p>

                {project.highlights?.length > 0 && (
                  <div className="mt-6">
                    <h2 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                      Key Highlights
                    </h2>
                    <ul className="mt-3 space-y-2.5">
                      {project.highlights.map((item) => (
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
              </div>

              <div className="space-y-6 md:col-span-5">
                <div className="glass-panel rounded-3xl p-6">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-violet-300">
                    Technologies Used
                  </h2>
                  {project.technologies?.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-slate-400">
                      Technology tags pending confirmation as development continues.
                    </p>
                  )}
                </div>

                {project.deployment && (
                  <div className="glass-panel rounded-3xl p-6">
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-300">
                      <Server className="h-4 w-4" />
                      <span>Deployment Setup</span>
                    </div>
                    <dl className="mt-4 space-y-2.5 text-sm">
                      {project.deployment.frontend && (
                        <div className="flex justify-between rounded-xl border border-white/8 bg-white/[0.02] px-3.5 py-2">
                          <dt className="text-slate-400">Frontend</dt>
                          <dd className="font-mono text-slate-100">{project.deployment.frontend}</dd>
                        </div>
                      )}
                      {project.deployment.backend && (
                        <div className="flex justify-between rounded-xl border border-white/8 bg-white/[0.02] px-3.5 py-2">
                          <dt className="text-slate-400">Backend</dt>
                          <dd className="font-mono text-slate-100">{project.deployment.backend}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Screenshots */}
            {project.screenshots?.length > 0 && (
              <div className="glass-panel rounded-3xl p-6 sm:p-8">
                <h2 className="font-display text-lg font-bold text-white">Screenshots</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {project.screenshots.map((shot, idx) => (
                    <a
                      key={shot.url + idx}
                      href={shot.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="overflow-hidden rounded-2xl border border-white/10 bg-[#070910] p-2"
                    >
                      <img
                        src={shot.url}
                        alt={`${project.title} screenshot ${idx + 1}`}
                        loading="lazy"
                        className="h-60 w-full object-contain transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.article>
        )}
      </main>

      <Footer />
    </div>
  );
}
