import { useEffect, useState } from 'react';
import { KeyRound, Loader2, Shield, Server } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { AdminLoadingState, inputClass, labelClass } from '../components/AdminUI';

export default function SettingsSection({ addToast }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/api/admin/settings');
        if (active) setSettings(data.settings);
      } catch (err) {
        addToast(err.message || 'Failed to load settings', 'error');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [addToast]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      addToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await apiRequest('/api/admin/password', {
        method: 'PUT',
        body: { currentPassword, newPassword },
      });
      addToast(res.message || 'Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      addToast(err.message || 'Failed to update password', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoadingState label="Loading settings..." />;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Password Security */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-6">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-sky-400" />
          <h2 className="font-display text-lg font-bold text-white">Change Admin Password</h2>
        </div>
        <p className="mt-1.5 text-xs text-slate-400">
          Passwords are hashed with bcrypt (cost 12) and never exposed to the client.
        </p>

        <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
          <div>
            <label className={labelClass}>Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>New Password (8+ chars)</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* System Diagnostics */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-6">
        <div className="flex items-center gap-2.5">
          <Server className="h-5 w-5 text-violet-400" />
          <h2 className="font-display text-lg font-bold text-white">Runtime Configuration</h2>
        </div>

        <dl className="mt-5 space-y-3 text-xs">
          {[
            ['Admin Account', settings?.adminEmail],
            ['Environment', settings?.environment],
            ['Database Mode', settings?.databaseMode],
            ['Media Storage', settings?.mediaProvider],
            ['Auth & CSRF', settings?.csrfProtection],
            ['Rate Limiting', settings?.rateLimiting],
          ].map(([label, val]) => (
            <div
              key={label}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/8 bg-[#0b0e18]/70 px-4 py-3"
            >
              <dt className="font-mono uppercase tracking-wider text-slate-400">{label}</dt>
              <dd className="font-mono text-sky-300">{val || '—'}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-3.5 text-xs text-slate-300">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
          <span>
            Database URIs, JWT secrets, and Cloudinary API keys remain strictly server-side inside environment variables.
          </span>
        </div>
      </div>
    </div>
  );
}
