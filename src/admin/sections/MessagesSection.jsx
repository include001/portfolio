import { useCallback, useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { AdminLoadingState, ConfirmDeleteModal } from '../components/AdminUI';

export default function MessagesSection({ addToast, onBadgeChange }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/admin/messages');
      setMessages(data.messages || []);
    } catch (err) {
      addToast(err.message || 'Failed to load messages', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const toggleRead = async (msg) => {
    try {
      await apiRequest(`/api/admin/messages/${msg._id}/read`, {
        method: 'PATCH',
        body: { read: !msg.read },
      });
      await Promise.all([loadMessages(), onBadgeChange?.()]);
    } catch (err) {
      addToast(err.message || 'Failed to update message status', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/admin/messages/${deleteTarget._id}`, { method: 'DELETE' });
      addToast('Message deleted');
      setDeleteTarget(null);
      await Promise.all([loadMessages(), onBadgeChange?.()]);
    } catch (err) {
      addToast(err.message || 'Failed to delete message', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AdminLoadingState label="Loading messages..." />;

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-400">
        Messages submitted through the public Contact form are stored securely in MongoDB.
      </p>

      {messages.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
          No messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`glass-panel rounded-3xl p-5 sm:p-6 ${
                !msg.read ? 'border-sky-400/35' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-base font-bold text-white">
                      {msg.subject}
                    </h3>
                    {!msg.read && (
                      <span className="rounded-full bg-blue-600 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-sky-300">
                    {msg.name} &lt;{msg.email}&gt;
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
                  >
                    {msg.read ? (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    aria-label={`Delete message ${msg.subject}`}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap rounded-2xl border border-white/8 bg-[#070912]/70 p-4 text-sm leading-relaxed text-slate-300">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Message?"
        description={`Remove the message "${deleteTarget?.subject}" permanently?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
