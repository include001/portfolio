import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Layout,
  Server,
  Code2,
  Cpu,
  BarChart3,
  Wrench,
  Database,
  Terminal,
  Sparkles,
  Braces,
  FileCode2,
  Atom,
  Wind,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { motionConfig } from '../config/motionConfig';
import SectionHeading from './SectionHeading';

const iconMap = {
  Layout,
  Server,
  Code2,
  Cpu,
  BarChart3,
  Wrench,
  Database,
  Terminal,
  Sparkles,
};

function getSkillBadge(skill) {
  const lower = skill.name.toLowerCase();
  if (lower.includes('react')) return { Icon: Atom, badge: 'JSX', color: 'text-sky-300 border-sky-400/30 bg-sky-500/10' };
  if (lower.includes('html')) return { Icon: FileCode2, badge: 'H5', color: 'text-orange-300 border-orange-400/30 bg-orange-500/10' };
  if (lower.includes('css3') || lower === 'css') return { Icon: Layout, badge: 'C3', color: 'text-blue-300 border-blue-400/30 bg-blue-500/10' };
  if (lower.includes('tailwind')) return { Icon: Wind, badge: 'TW', color: 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10' };
  if (lower.includes('javascript')) return { Icon: Braces, badge: 'JS', color: 'text-amber-300 border-amber-400/30 bg-amber-500/10' };
  if (lower.includes('node')) return { Icon: Server, badge: 'ND', color: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10' };
  if (lower.includes('express')) return { Icon: Server, badge: 'EX', color: 'text-slate-200 border-white/20 bg-white/10' };
  if (lower.includes('mongo')) return { Icon: Database, badge: 'DB', color: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10' };
  if (lower.includes('python')) return { Icon: Terminal, badge: 'PY', color: 'text-sky-300 border-sky-400/30 bg-sky-500/10' };
  if (lower === 'c++') return { Icon: Code2, badge: 'C++', color: 'text-indigo-300 border-indigo-400/30 bg-indigo-500/10' };
  if (lower === 'c') return { Icon: Code2, badge: 'C', color: 'text-blue-300 border-blue-400/30 bg-blue-500/10' };
  if (lower.includes('data structures')) return { Icon: Cpu, badge: 'DSA', color: 'text-violet-300 border-violet-400/30 bg-violet-500/10' };
  return { Icon: iconMap[skill.icon] || Sparkles, badge: null, color: 'text-sky-300 border-blue-400/25 bg-blue-500/10' };
}

function SkillCategoryCard({ category, idx }) {
  const shouldReduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const IconComponent = iconMap[category.icon] || Code2;
  const isBlue = category.accent === 'blue';

  const handlePointerMove = (e) => {
    if (shouldReduceMotion || window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const maxTilt = motionConfig.sections.cardTiltMaxDeg * 0.8;
    setTilt({
      rotateX: Number((-y * maxTilt).toFixed(2)),
      rotateY: Number((x * maxTilt).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  return (
    <motion.div
      layout
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, rotateX: 6 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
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
      className={`glass-panel glass-panel-hover flex flex-col rounded-3xl p-6 ${
        category.id === 'frontend' ? 'md:col-span-2 lg:col-span-2' : ''
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/8 pb-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${
              isBlue
                ? 'border-blue-500/30 bg-blue-500/10 text-sky-300'
                : 'border-violet-500/30 bg-violet-500/10 text-violet-300'
            }`}
          >
            <IconComponent className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              {category.title}
            </h3>
            <p className="text-xs text-slate-400">{category.subtitle}</p>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
          {String(category.skills.length).padStart(2, '0')}
        </span>
      </div>

      {/* Staggered 3D skill items */}
      <div
        className={`grid gap-3 ${
          category.id === 'frontend' ? 'sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
        }`}
      >
        {category.skills.map((skill, sIdx) => {
          const { Icon: SkillIcon, badge, color } = getSkillBadge(skill);

          return (
            <motion.div
              key={skill.id || skill.name}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, rotateX: 6 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.35, delay: Math.min(sIdx * 0.04, 0.2) }}
              whileHover={shouldReduceMotion ? undefined : { y: -3, scale: 1.015 }}
              className="group rounded-2xl border border-white/8 bg-[#0b0e18]/75 p-4 transition-colors hover:border-blue-400/35 hover:bg-[#101526]"
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border font-mono text-[10px] font-bold transition-transform duration-300 group-hover:scale-105 ${color}`}
                  >
                    {badge || <SkillIcon className="h-3.5 w-3.5" />}
                  </span>
                  <span className="font-display text-sm font-semibold leading-snug text-slate-100 group-hover:text-white">
                    {skill.name}
                  </span>
                </div>

                {skill.proficiencyLabel && (
                  <span className="shrink-0 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] text-sky-200">
                    {skill.proficiencyLabel}
                  </span>
                )}
              </div>

              <p className="mt-2 font-mono text-[11px] text-slate-400">
                {skill.tag || skill.proficiencyLabel || 'Core Stack'}
              </p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default function Skills() {
  const { skillCategories, loading } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const activeFilter =
    selectedCategory === 'all' || skillCategories.some((c) => c.id === selectedCategory)
      ? selectedCategory
      : 'all';

  const visibleCategories =
    activeFilter === 'all'
      ? skillCategories
      : skillCategories.filter((cat) => cat.id === activeFilter);

  return (
    <section id="skills" className="perspective-1200 relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Technical Stack"
          title="Skills & Technologies."
          description="Organized across full-stack web engineering, core programming languages, Computer Science fundamentals, and active Data Analytics study."
        />

        {/* Interactive Category Filter */}
        <div
          className="mb-10 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter skills by category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all ${
              activeFilter === 'all'
                ? 'border border-sky-400/50 bg-gradient-to-r from-blue-500/25 to-violet-500/25 text-white shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
            }`}
          >
            All Categories
          </button>

          {skillCategories.map((cat) => {
            const active = activeFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all ${
                  active
                    ? 'border border-sky-400/50 bg-gradient-to-r from-blue-500/25 to-violet-500/25 text-white shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                    : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>

        {loading && skillCategories.length === 0 ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-sm text-slate-400">
            Loading skills...
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-sm text-slate-400">
            No published skills in this category yet.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleCategories.map((category, idx) => (
              <SkillCategoryCard key={category.id} category={category} idx={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
