import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  Loader2,
  FileText,
} from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../../lib/api';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  AdminLoadingState,
  ConfirmDeleteModal,
  inputClass,
  labelClass,
} from '../components/AdminUI';

const emptyCert = {
  title: '',
  issuer: '',
  date: '',
  category: 'Certification',
  certificateId: '',
  credentialUrl: '',
  imageUrl: '',
  imagePublicId: null,
  pdfUrl: '',
  pdfPublicId: null,
  description: '',
  published: true,
};

export default function CertificatesSection({ addToast }) {
  const { refreshPortfolio } = usePortfolio();
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCert);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCertificates = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/admin/certificates');
      setCerts(data.certificates || []);
    } catch (err) {
      addToast(err.message || 'Failed to load certificates', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyCert);
    setModalOpen(true);
  };

  const openEdit = (cert) => {
    setEditingId(cert._id);
    setForm({
      title: cert.title || '',
      issuer: cert.issuer || '',
      date: cert.date || '',
      category: cert.category || 'Certification',
      certificateId: cert.certificateId || '',
      credentialUrl: cert.credentialUrl || '',
      imageUrl: cert.imageUrl || '',
      imagePublicId: cert.imagePublicId || null,
      pdfUrl: cert.pdfUrl || '',
      pdfPublicId: cert.pdfPublicId || null,
      description: cert.description || '',
      published: cert.published !== false,
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      addToast('Certificate image must be JPG, JPEG, or PNG.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Certificate image must be under 5MB.', 'error');
      return;
    }

    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const data = await apiRequest('/api/admin/upload/certificate', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setForm((prev) => ({
        ...prev,
        imageUrl: data.asset.url,
        imagePublicId: data.asset.publicId,
      }));
      addToast('Certificate image uploaded');
    } catch (err) {
      addToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleUploadPdf = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf') {
      addToast('Please select a valid PDF file.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      addToast('Certificate PDF must be under 10MB.', 'error');
      return;
    }

    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const data = await apiRequest('/api/admin/upload/certificate', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setForm((prev) => ({
        ...prev,
        pdfUrl: data.asset.url,
        pdfPublicId: data.asset.publicId,
      }));
      addToast('Certificate PDF uploaded');
    } catch (err) {
      addToast(err.message || 'PDF upload failed', 'error');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.issuer.trim() || !form.date.trim()) {
      addToast('Title, issuer, and completion date are required.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      date: form.date.trim(),
      category: form.category.trim() || 'Certification',
      certificateId: form.certificateId.trim() || null,
      credentialUrl: form.credentialUrl.trim() || null,
      imageUrl: form.imageUrl.trim(),
      imagePublicId: form.imagePublicId || null,
      pdfUrl: form.pdfUrl.trim() || null,
      pdfPublicId: form.pdfPublicId || null,
      description: form.description.trim(),
      published: form.published,
    };

    try {
      if (editingId) {
        await apiRequest(`/api/admin/certificates/${editingId}`, {
          method: 'PUT',
          body: payload,
        });
        addToast('Certificate updated');
      } else {
        await apiRequest('/api/admin/certificates', {
          method: 'POST',
          body: payload,
        });
        addToast('Certificate added');
      }
      setModalOpen(false);
      await Promise.all([loadCertificates(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to save certificate', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (cert) => {
    try {
      await apiRequest(`/api/admin/certificates/${cert._id}`, {
        method: 'PUT',
        body: { ...cert, published: !cert.published },
      });
      addToast(cert.published ? 'Certificate unpublished' : 'Certificate published');
      await Promise.all([loadCertificates(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to toggle publish state', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/admin/certificates/${deleteTarget._id}`, { method: 'DELETE' });
      addToast('Certificate deleted');
      setDeleteTarget(null);
      await Promise.all([loadCertificates(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to delete certificate', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AdminLoadingState label="Loading certificates..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-400">
          Upload certificate images or PDFs and control which credentials appear publicly.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Certificate</span>
        </button>
      </div>

      {certs.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
          No certificates added yet.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {certs.map((cert) => (
            <div key={cert._id} className="glass-panel flex flex-col overflow-hidden rounded-3xl">
              <div className="relative aspect-[16/10] bg-[#080b14]">
                {cert.imageUrl ? (
                  <img
                    src={resolveMediaUrl(cert.imageUrl)}
                    alt={cert.title}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                    <FileText className="h-9 w-9 text-sky-400" />
                    <span className="font-mono text-xs">PDF Certificate</span>
                  </div>
                )}
                <span
                  className={`absolute top-3 left-3 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                    cert.published
                      ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                      : 'border border-amber-500/40 bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {cert.published ? 'Published' : 'Draft'}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-base font-bold text-white">{cert.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{cert.issuer}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">{cert.date}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(cert)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublish(cert)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-400/50"
                  >
                    {cert.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-emerald-400" />}
                    <span>{cert.published ? 'Unpublish' : 'Publish'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cert)}
                    className="ml-auto inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#090c16] p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Certificate' : 'Add Certificate'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-white/10 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className={labelClass}>Certificate Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Issuing Organization *</label>
                  <input
                    type="text"
                    required
                    value={form.issuer}
                    onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Completion Date *</label>
                  <input
                    type="text"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className={inputClass}
                    placeholder="e.g. 14 March 2026"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Credential ID (Optional)</label>
                  <input
                    type="text"
                    value={form.certificateId}
                    onChange={(e) => setForm({ ...form, certificateId: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Verification URL (Optional)</label>
                <input
                  type="url"
                  value={form.credentialUrl}
                  onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://..."
                />
              </div>

              {/* Image & PDF uploads */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Certificate Image (JPG/PNG)</label>
                  {form.imageUrl && (
                    <img
                      src={resolveMediaUrl(form.imageUrl)}
                      alt="Preview"
                      className="mb-2 h-24 w-full rounded-xl border border-white/15 object-cover"
                    />
                  )}
                  <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-500/35 bg-blue-500/10 px-3 py-2.5 text-xs font-semibold text-sky-200 hover:bg-blue-500/20">
                    {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>Certificate PDF (Optional)</label>
                  {form.pdfUrl && (
                    <a
                      href={resolveMediaUrl(form.pdfUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mb-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-sky-300"
                    >
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="truncate">PDF Attached</span>
                    </a>
                  )}
                  <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-violet-500/35 bg-violet-500/10 px-3 py-2.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/20">
                    {uploadingPdf ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    <span>{uploadingPdf ? 'Uploading...' : 'Upload PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={handleUploadPdf}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputClass}
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="h-4 w-4 rounded accent-emerald-500"
                />
                <span>Publish on Public Portfolio</span>
              </label>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage || uploadingPdf}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Create Certificate'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Certificate?"
        description={`Delete "${deleteTarget?.title}" permanently?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
