import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Award,
  Calendar,
  Building2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Hash,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { motionConfig } from '../config/motionConfig';
import SectionHeading from './SectionHeading';

function CertificateCard({ cert, index, onOpen }) {
  const shouldReduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const entryRotateY = index % 3 === 0 ? 5 : index % 3 === 2 ? -5 : 0;

  const handlePointerMove = (e) => {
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

  return (
    <motion.article
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 24, rotateX: 6, rotateY: entryRotateY }
      }
      whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={
        shouldReduceMotion
          ? undefined
          : {
              transformPerspective: 1100,
              transform: `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              transition: 'transform 0.22s ease-out',
            }
      }
      className="glass-panel glass-panel-hover group flex flex-col overflow-hidden rounded-3xl"
    >
      {/* Thumbnail */}
      <div
        onClick={() => onOpen(index)}
        className="relative aspect-[16/11] cursor-pointer overflow-hidden bg-[#060912] p-2"
      >
        {cert.image ? (
          <img
            src={cert.image}
            alt={cert.title}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0e1526] to-[#080b14] text-slate-300">
            <FileText className="h-10 w-10 text-sky-400" />
            <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
              PDF Certificate
            </span>
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#080b14]/70 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          {cert.category && (
            <span className="mb-2.5 inline-block rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-0.5 font-mono text-[11px] text-sky-300">
              {cert.category}
            </span>
          )}
          <h3 className="font-display text-lg font-bold leading-snug text-white">
            {cert.title}
          </h3>
          <div className="mt-3 space-y-1.5 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-violet-400" />
              <span>{cert.issuer}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span>{cert.date}</span>
            </p>
            {cert.certificateId && (
              <p className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
                <Hash className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span className="truncate" title={cert.certificateId}>
                  ID: {cert.certificateId}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => onOpen(index)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-xs font-semibold text-sky-200 transition-all hover:border-sky-400/60 hover:bg-blue-500/20 hover:text-white"
          >
            <Eye className="h-4 w-4" />
            <span>View Certificate</span>
          </button>
          {cert.credentialUrl && (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Verify ${cert.title}`}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20"
              title="Verify Credential"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {cert.pdfUrl && (
            <a
              href={cert.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open PDF for ${cert.title}`}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
              title="Open original PDF"
            >
              <FileText className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function Certificates() {
  const { certificates, loading } = usePortfolio();
  const [activeIndex, setActiveIndex] = useState(null);
  const [zoom, setZoom] = useState(1);

  const activeCert = activeIndex !== null ? certificates[activeIndex] : null;

  const openAt = (index) => {
    setZoom(1);
    setActiveIndex(index);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setZoom(1);
        setActiveIndex((prev) => (prev + 1) % certificates.length);
      }
      if (e.key === 'ArrowLeft') {
        setZoom(1);
        setActiveIndex((prev) => (prev - 1 + certificates.length) % certificates.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, certificates.length]);

  return (
    <section id="certificates" className="perspective-1200 relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Credentials"
          title="Certificates & Achievements."
          description="Verified completion and participation certificates across Generative AI, Cloud, and Artificial Intelligence. Click any certificate for full-size preview."
        />

        {loading && certificates.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-slate-400">
            Loading certificates...
          </div>
        ) : certificates.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-slate-400">
            No published certificates yet.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {certificates.map((cert, index) => (
              <CertificateCard
                key={cert.id}
                cert={cert}
                index={index}
                onOpen={openAt}
              />
            ))}
          </div>
        )}
      </div>

      {/* Full-size Lightbox Modal with Zoom */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeCert && (
              <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-4 backdrop-blur-lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-lightbox-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#090c16] p-5 sm:p-7 shadow-2xl"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 shrink-0 text-sky-400" />
                  <h3
                    id="certificate-lightbox-title"
                    className="font-display text-base font-bold text-white sm:text-xl"
                  >
                    {activeCert.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {activeCert.image && (
                    <>
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                        aria-label="Zoom out"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                      >
                        <ZoomOut className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                        aria-label="Zoom in"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </button>
                      {zoom !== 1 && (
                        <button
                          type="button"
                          onClick={() => setZoom(1)}
                          aria-label="Reset zoom"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    aria-label="Close certificate preview"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative max-h-[62vh] overflow-auto rounded-2xl border border-white/10 bg-[#05070d]">
                {activeCert.image ? (
                  <img
                    src={activeCert.image}
                    alt={activeCert.title}
                    style={{ transform: `scale(${zoom})`, transformOrigin: 'center top' }}
                    className="mx-auto max-h-[62vh] w-full object-contain transition-transform duration-200"
                  />
                ) : activeCert.pdfUrl ? (
                  <iframe
                    title={activeCert.title}
                    src={activeCert.pdfUrl}
                    className="h-[62vh] w-full"
                  />
                ) : null}
              </div>

              {activeCert.description && (
                <p className="mt-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {activeCert.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-slate-300 sm:text-sm">
                  <span className="font-semibold text-white">{activeCert.issuer}</span>
                  <span className="mx-2 text-slate-600">&middot;</span>
                  <span className="font-mono text-slate-400">{activeCert.date}</span>
                  {activeCert.certificateId && (
                    <>
                      <span className="mx-2 text-slate-600">&middot;</span>
                      <span className="font-mono text-xs text-sky-300">
                        ID: {activeCert.certificateId}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {activeCert.pdfUrl && (
                    <a
                      href={activeCert.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-white"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Open PDF</span>
                    </a>
                  )}
                  {activeCert.credentialUrl && (
                    <a
                      href={activeCert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setActiveIndex((prev) => (prev - 1 + certificates.length) % certificates.length);
                    }}
                    aria-label="Previous certificate"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setActiveIndex((prev) => (prev + 1) % certificates.length);
                    }}
                    aria-label="Next certificate"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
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
