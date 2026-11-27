import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderGit2,
  Award,
  Code2,
  User,
  FileText,
  Mail,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Loader2,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { apiRequest } from '../lib/api';
import { AdminToastStack } from './components/AdminUI';
import OverviewSection from './sections/OverviewSection';
import ProjectsSection from './sections/ProjectsSection';
import CertificatesSection from './sections/CertificatesSection';
import SkillsSection from './sections/SkillsSection';
import ProfileSection from './sections/ProfileSection';
import ResumeSection from './sections/ResumeSection';
import MessagesSection from './sections/MessagesSection';
import SettingsSection from './sections/SettingsSection';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const { admin, checkingSession, logout } = useAdminAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshUnreadBadge = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/overview');
      setUnreadMessages(data?.stats?.unreadMessages || 0);
    } catch {
      // Ignore badge fetch errors
    }
  }, []);

  useEffect(() => {
    if (admin) {
      refreshUnreadBadge();
    }
  }, [admin, refreshUnreadBadge]);

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06070b] text-slate-300">
        <div className="flex items-center gap-3 font-mono text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-sky-400" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handleNavSelect = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#06070b] text-slate-100">
      <div className="tech-grid-bg pointer-events-none fixed inset-0 opacity-40" aria-hidden="true" />

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#080a12]/90 backdrop-blur-xl lg:flex">
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/35 bg-blue-500/10 font-display text-sm font-bold text-sky-300">
              RKV
            </span>
            <div>
              <p className="font-display text-sm font-bold text-white">Portfolio CMS</p>
              <p className="font-mono text-[10px] text-slate-400 truncate max-w-[140px]">
                {admin.email}
              </p>
            </div>
          </div>

          <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-1 p-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavSelect(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'border border-blue-500/35 bg-gradient-to-r from-blue-500/20 to-violet-500/15 text-white shadow-[0_0_20px_rgba(59,130,246,0.14)]'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'messages' && unreadMessages > 0 && (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      {unreadMessages}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-1.5 border-t border-white/10 p-4">
            <Link
              to="/"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.04] hover:text-white"
            >
              <ExternalLink className="h-4 w-4 text-sky-400" />
              <span>View Portfolio</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-72 flex-col border-r border-white/10 bg-[#090c15] p-4"
            >
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/35 bg-blue-500/10 font-display text-xs font-bold text-sky-300">
                    RKV
                  </span>
                  <span className="font-display text-sm font-bold text-white">Portfolio CMS</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavSelect(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'border border-blue-500/35 bg-blue-500/15 text-white'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'messages' && unreadMessages > 0 && (
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                          {unreadMessages}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="space-y-1 border-t border-white/10 pt-4">
                <Link
                  to="/"
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-slate-300 hover:bg-white/5"
                >
                  <ExternalLink className="h-4 w-4 text-sky-400" />
                  <span>View Portfolio</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-rose-300 hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Mobile/Context Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#070910]/85 px-4 py-3.5 backdrop-blur-xl sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-lg font-bold text-white sm:text-xl">
                  {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden sm:inline">View Public Site</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
            {activeTab === 'overview' && (
              <OverviewSection onNavigate={handleNavSelect} />
            )}
            {activeTab === 'projects' && <ProjectsSection addToast={addToast} />}
            {activeTab === 'certificates' && <CertificatesSection addToast={addToast} />}
            {activeTab === 'skills' && <SkillsSection addToast={addToast} />}
            {activeTab === 'profile' && <ProfileSection addToast={addToast} />}
            {activeTab === 'resume' && <ResumeSection addToast={addToast} />}
            {activeTab === 'messages' && (
              <MessagesSection addToast={addToast} onBadgeChange={refreshUnreadBadge} />
            )}
            {activeTab === 'settings' && <SettingsSection addToast={addToast} />}
          </main>
        </div>
      </div>

      <AdminToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
