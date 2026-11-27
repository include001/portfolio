import { useCallback, useEffect, useState } from 'react';
import { Download, FileText, Loader2, Trash2, Upload, ExternalLink } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../../lib/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { AdminLoadingState, ConfirmDeleteModal } from '../components/AdminUI';

export default function ResumeSection({ addToast }) {
  const { refreshPortfolio } = usePortfolio();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const loadResume = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/admin/resume');
      setResume(data.resume);
    } catch (err) {
      addToast(err.message || 'Failed to load resume info', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf') {
      addToast('Only PDF files are accepted for your resume.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      addToast('Resume PDF must be 10MB or smaller.', 'error');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const data = await apiRequest('/api/admin/resume', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setResume(data.resume);
      addToast('Resume PDF updated and published');
      await refreshPortfolio();
    } catch (err) {
      addToast(err.message || 'Resume upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const data = await apiRequest('/api/admin/resume', { method: 'DELETE' });
      setResume(data.resume);
      setResetConfirmOpen(false);
      addToast('Uploaded resume removed and reverted to default placeholder');
      await refreshPortfolio();
    } catch (err) {
      addToast(err.message || 'Failed to remove resume', 'error');
    } finally {
      setResetting(false);
    }
  };

  if (loading) return <AdminLoadingState label="Loading resume management..." />;

  const activeUrl = resolveMediaUrl(resume?.resumeUrl || '/assets/resume/Raj_Kumar_Verma_Resume.pdf');

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-500/35 bg-blue-500/10 text-sky-400">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {resume?.resumeFileName || 'Raj_Kumar_Verma_Resume.pdf'}
              </h2>
              <p className="mt-1 font-mono text-xs text-slate-400">
                {resume?.isResumePlaceholder
                  ? 'Currently using default placeholder PDF'
                  : 'Custom uploaded resume active'}
              </p>
              {resume?.resumeUpdatedAt && (
                <p className="mt-1 font-mono text-[11px] text-slate-500">
                  Last updated: {new Date(resume.resumeUpdatedAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:opacity-95">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              <span>{uploading ? 'Uploading PDF...' : 'Upload / Replace Resume PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleUpload}
                className="hidden"
              />
            </label>

            <a
              href={activeUrl}
              download={resume?.resumeFileName || 'Raj_Kumar_Verma_Resume.pdf'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-sky-400/50"
            >
              <Download className="h-4 w-4 text-sky-400" />
              <span>Download</span>
            </a>

            {!resume?.isResumePlaceholder && (
              <button
                type="button"
                onClick={() => setResetConfirmOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete Custom PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Embedded PDF Preview */}
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
              Live PDF Preview
            </span>
            <a
              href={activeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-400 hover:underline"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="h-[560px] overflow-hidden rounded-2xl border border-white/10 bg-[#05070d]">
            <iframe
              key={activeUrl}
              title="Current Resume PDF Preview"
              src={activeUrl}
              className="h-full w-full"
            />
          </div>
        </div>
      </div>

      <ConfirmDeleteModal
        open={resetConfirmOpen}
        title="Delete Custom Resume PDF?"
        description="This removes your uploaded resume PDF from storage and reverts the public download button to the default placeholder PDF."
        confirmLabel="Delete Resume"
        loading={resetting}
        onConfirm={handleReset}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
