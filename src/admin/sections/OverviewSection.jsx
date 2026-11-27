import { useEffect, useState } from 'react';
import {
  FolderGit2,
  CheckCircle2,
  FileEdit,
  Award,
  Code2,
  Clock,
  Activity,
  ArrowRight,
  Mail,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { AdminLoadingState } from '../components/AdminUI';

export default function OverviewSection({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/api/admin/overview');
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load overview metrics.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <AdminLoadingState label="Loading dashboard overview..." />;

  if (error) {
    return (
      <div className="glass-panel rounded-3xl border border-rose-500/35 p-6 text-sm text-rose-200">
        {error}
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentActivities = data?.recentActivities || [];

  const cards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects ?? 0,
      icon: FolderGit2,
      accent: 'text-sky-400 border-blue-500/30 bg-blue-500/10',
      tab: 'projects',
    },
    {
      label: 'Published Projects',
      value: stats.publishedProjects ?? 0,
      icon: CheckCircle2,
      accent: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
      tab: 'projects',
    },
    {
      label: 'Draft Projects',
      value: stats.draftProjects ?? 0,
      icon: FileEdit,
      accent: 'text-amber-300 border-amber-500/30 bg-amber-500/10',
      tab: 'projects',
    },
    {
      label: 'Total Certificates',
      value: stats.totalCertificates ?? 0,
      icon: Award,
      accent: 'text-violet-300 border-violet-500/30 bg-violet-500/10',
      tab: 'certificates',
    },
    {
      label: 'Total Skills',
      value: stats.totalSkills ?? 0,
      icon: Code2,
      accent: 'text-sky-300 border-sky-500/30 bg-sky-500/10',
      tab: 'skills',
    },
    {
      label: 'Unread Messages',
      value: stats.unreadMessages ?? 0,
      icon: Mail,
      accent: 'text-blue-300 border-blue-500/30 bg-blue-500/10',
      tab: 'messages',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate?.(card.tab)}
              className="glass-panel glass-panel-hover flex items-center justify-between rounded-3xl p-5 text-left"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-3xl font-bold text-white">
                  {card.value}
                </p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${card.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Last Updated & Quick Links */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <Clock className="h-5 w-5 text-sky-400" />
            <h2 className="font-display text-lg font-bold text-white">Last Updated</h2>
          </div>
          <p className="mt-3 font-mono text-sm text-slate-200">
            {stats.lastUpdated
              ? new Date(stats.lastUpdated).toLocaleString()
              : 'No CMS mutations recorded yet'}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            All published edits made here immediately synchronize with MongoDB and appear on your public portfolio.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5">
            {[
              { label: 'Add Project', tab: 'projects' },
              { label: 'Add Certificate', tab: 'certificates' },
              { label: 'Edit Profile', tab: 'profile' },
              { label: 'Update Resume', tab: 'resume' },
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => onNavigate?.(q.tab)}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:bg-blue-500/10"
              >
                <span>{q.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Real Recent Activity Log */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-violet-400" />
            <h2 className="font-display text-lg font-bold text-white">Recent Activities</h2>
          </div>

          {recentActivities.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-xs text-slate-400">
              No admin activities recorded yet. Changes you make will appear here automatically.
            </p>
          ) : (
            <ul className="space-y-3">
              {recentActivities.map((item) => (
                <li
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#0b0e18]/75 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white">
                      {item.action}
                      {item.entityTitle ? (
                        <span className="text-sky-300"> — {item.entityTitle}</span>
                      ) : null}
                    </p>
                    {item.details && (
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        {item.details}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
