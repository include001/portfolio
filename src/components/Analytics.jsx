import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Database,
  FileSpreadsheet,
  BarChart3,
  Terminal,
  Sparkles,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { analyticsSectionData } from '../data/analytics';
import SectionHeading from './SectionHeading';

const toolIcons = {
  Python: Terminal,
  SQL: Database,
  Excel: FileSpreadsheet,
  'Power BI': BarChart3,
};

export default function Analytics() {
  const shouldReduceMotion = useReducedMotion();
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const activeStage = analyticsSectionData.workflowStages[activeStageIdx];

  return (
    <section id="analytics" className="perspective-1200 relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Secondary Track"
          title={analyticsSectionData.headline}
          description={analyticsSectionData.intro}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Interactive Learning Workflow & Python Focus with 3D perspective */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotateY: 4 }}
            whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={shouldReduceMotion ? undefined : { transformPerspective: 1100 }}
            className="glass-panel flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 text-sky-300">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Analytics Learning Workflow
                    </h3>
                    <p className="font-mono text-[11px] text-slate-400">
                      Click any stage to inspect my study focus
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive 4-stage pipeline */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {analyticsSectionData.workflowStages.map((stage, idx) => {
                  const active = idx === activeStageIdx;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStageIdx(idx)}
                      className={`rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-sky-400/50 bg-gradient-to-br from-blue-500/20 to-violet-500/15 text-white shadow-[0_0_25px_rgba(59,130,246,0.16)]'
                          : 'border-white/8 bg-[#0b0e18]/75 text-slate-400 hover:border-white/20 hover:text-slate-200'
                      }`}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                        Step {stage.step}
                      </span>
                      <p className="mt-1 font-display text-xs font-bold sm:text-sm">
                        {stage.title}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active Stage Details with smooth transition */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStage.id}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 rounded-2xl border border-white/10 bg-[#070911]/90 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-sky-300">
                      {activeStage.step} &middot; {activeStage.title}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                      {activeStage.toolFocus}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {activeStage.summary}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Honest Python-focused learning showcase */}
            <div className="mt-6 rounded-2xl border border-blue-500/25 bg-blue-500/[0.07] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-sky-400" />
                  <span className="font-mono text-xs uppercase tracking-wider text-sky-300">
                    {analyticsSectionData.currentFocus.label}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 font-mono text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  {analyticsSectionData.currentFocus.status}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {analyticsSectionData.currentFocus.description}
              </p>
            </div>
          </motion.div>

          {/* Right: Dedicated Learning Roadmap Cards for Python, SQL, Excel & Power BI */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotateY: -4 }}
            whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={shouldReduceMotion ? undefined : { transformPerspective: 1100 }}
            className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-7"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Data Analytics Learning Roadmap
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Transparent learning status — tools marked &ldquo;Planned Learning Track&rdquo; are upcoming goals, not claimed current expertise.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {analyticsSectionData.toolTracks.map((track, idx) => {
                const Icon = toolIcons[track.tool] || Database;
                const isActive = track.statusTone === 'active';

                return (
                  <motion.div
                    key={track.id}
                    initial={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, rotateX: 8 }
                    }
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{ duration: 0.45, delay: idx * 0.07 }}
                    whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                    className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                      isActive
                        ? 'border-blue-500/30 bg-[#0b1120]/90 hover:border-sky-400/50'
                        : 'border-white/10 bg-[#0b0e18]/70 hover:border-violet-400/35'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                              isActive
                                ? 'border-sky-400/35 bg-sky-500/15 text-sky-300'
                                : 'border-violet-400/30 bg-violet-500/10 text-violet-300'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="whitespace-nowrap font-display text-base font-bold text-white">
                            {track.tool}
                          </span>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                            isActive
                              ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border border-violet-500/30 bg-violet-500/10 text-violet-300'
                          }`}
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          {track.status}
                        </span>
                      </div>

                      <h4 className="mt-3.5 font-display text-sm font-semibold text-slate-100">
                        {track.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {track.description}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {track.topics.map((topic) => (
                          <span
                            key={topic}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>

                      {track.repoUrl && (
                        <a
                          href={track.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-300 hover:underline"
                        >
                          <span>Repo</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
