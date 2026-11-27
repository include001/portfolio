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
  Star,
  Image as ImageIcon,
} from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../../lib/api';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  AdminLoadingState,
  ConfirmDeleteModal,
  inputClass,
  labelClass,
} from '../components/AdminUI';

const emptyForm = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  thumbnailUrl: '',
  thumbnailPublicId: null,
  screenshots: [],
  technologiesInput: '',
  githubUrl: '',
  liveUrl: '',
  category: 'Web Development',
  status: 'Completed',
  frontendHost: '',
  backendHost: '',
  highlightsInput: '',
  featured: false,
  published: true,
};

export default function ProjectsSection({ addToast }) {
  const { refreshPortfolio } = usePortfolio();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingShots, setUploadingShots] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/admin/projects');
      setProjects(data.projects || []);
    } catch (err) {
      addToast(err.message || 'Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (proj) => {
    setEditingId(proj._id);
    setForm({
      title: proj.title || '',
      shortDescription: proj.shortDescription || '',
      fullDescription: proj.fullDescription || '',
      thumbnailUrl: proj.thumbnailUrl || '',
      thumbnailPublicId: proj.thumbnailPublicId || null,
      screenshots: proj.screenshots || [],
      technologiesInput: (proj.technologies || []).join(', '),
      githubUrl: proj.githubUrl || '',
      liveUrl: proj.liveUrl || '',
      category: proj.category || 'Web Development',
      status: proj.status || 'Completed',
      frontendHost: proj.deployment?.frontend || '',
      backendHost: proj.deployment?.backend || '',
      highlightsInput: (proj.highlights || []).join('\n'),
      featured: Boolean(proj.featured),
      published: proj.published !== false,
    });
    setModalOpen(true);
  };

  const validateImageFile = (file) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      throw new Error('Only JPG, JPEG, PNG, and WebP images are allowed.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must be 5MB or less.');
    }
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      validateImageFile(file);
      setUploadingThumb(true);
      const fd = new FormData();
      fd.append('folder', 'projects');
      fd.append('file', file);
      const data = await apiRequest('/api/admin/upload/image', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setForm((prev) => ({
        ...prev,
        thumbnailUrl: data.asset.url,
        thumbnailPublicId: data.asset.publicId,
      }));
      addToast('Thumbnail uploaded successfully');
    } catch (err) {
      addToast(err.message || 'Thumbnail upload failed', 'error');
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleScreenshotsUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    try {
      files.forEach(validateImageFile);
      setUploadingShots(true);
      const fd = new FormData();
      fd.append('folder', 'projects');
      files.slice(0, 6).forEach((file) => fd.append('files', file));
      const data = await apiRequest('/api/admin/upload/images', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setForm((prev) => ({
        ...prev,
        screenshots: [...prev.screenshots, ...(data.assets || [])],
      }));
      addToast(`${data.assets?.length || 0} screenshot(s) uploaded`);
    } catch (err) {
      addToast(err.message || 'Screenshots upload failed', 'error');
    } finally {
      setUploadingShots(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.shortDescription.trim()) {
      addToast('Project title and short description are required.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      thumbnailPublicId: form.thumbnailPublicId || null,
      screenshots: form.screenshots,
      technologies: form.technologiesInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      githubUrl: form.githubUrl.trim() || null,
      liveUrl: form.liveUrl.trim() || null,
      category: form.category.trim() || 'Web Development',
      status: form.status,
      deployment: {
        frontend: form.frontendHost.trim(),
        backend: form.backendHost.trim(),
      },
      highlights: form.highlightsInput
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean),
      featured: form.featured,
      published: form.published,
    };

    try {
      if (editingId) {
        await apiRequest(`/api/admin/projects/${editingId}`, {
          method: 'PUT',
          body: payload,
        });
        addToast('Project updated and synced with public portfolio');
      } else {
        await apiRequest('/api/admin/projects', {
          method: 'POST',
          body: payload,
        });
        addToast('Project created successfully');
      }
      setModalOpen(false);
      await Promise.all([loadProjects(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to save project', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (proj) => {
    try {
      await apiRequest(`/api/admin/projects/${proj._id}`, {
        method: 'PUT',
        body: {
          ...proj,
          published: !proj.published,
        },
      });
      addToast(proj.published ? 'Project moved to drafts' : 'Project published to portfolio');
      await Promise.all([loadProjects(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to update publish state', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/admin/projects/${deleteTarget._id}`, { method: 'DELETE' });
      addToast('Project deleted');
      setDeleteTarget(null);
      await Promise.all([loadProjects(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to delete project', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AdminLoadingState label="Loading projects..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">
            Create, edit, publish/unpublish, and manage screenshots for your projects.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
          No projects yet. Click &ldquo;Add Project&rdquo; to create your first project.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="glass-panel flex flex-col overflow-hidden rounded-3xl"
            >
              <div className="relative aspect-[16/9] bg-[#080b14]">
                {proj.thumbnailUrl ? (
                  <img
                    src={resolveMediaUrl(proj.thumbnailUrl)}
                    alt={proj.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-600">
                    <ImageIcon className="h-10 w-10" />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                      proj.published
                        ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                        : 'border border-amber-500/40 bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {proj.published ? 'Published' : 'Draft'}
                  </span>
                  <span className="rounded-full border border-white/15 bg-[#090c16]/80 px-2.5 py-1 font-mono text-[10px] text-slate-200">
                    {proj.status}
                  </span>
                  {proj.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/20 px-2.5 py-1 font-mono text-[10px] text-sky-200">
                      <Star className="h-3 w-3" />
                      Featured
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">{proj.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {proj.shortDescription}
                  </p>
                  {proj.technologies?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {proj.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => openEditModal(proj)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublish(proj)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-400/50 hover:text-white"
                  >
                    {proj.published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(proj)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#090c16] p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full border border-white/10 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Project Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className={inputClass}
                    placeholder="e.g. MERN To-Do List"
                  />
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                    placeholder="Web Development"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Short Description *</label>
                <textarea
                  rows={2}
                  required
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className={inputClass}
                  placeholder="Concise summary shown on project cards"
                />
              </div>

              <div>
                <label className={labelClass}>Detailed Description</label>
                <textarea
                  rows={3}
                  value={form.fullDescription}
                  onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                  className={inputClass}
                  placeholder="Detailed explanation for project modal"
                />
              </div>

              {/* Thumbnail Upload & Preview */}
              <div>
                <label className={labelClass}>Project Thumbnail Image</label>
                <div className="flex flex-wrap items-center gap-4">
                  {form.thumbnailUrl && (
                    <img
                      src={resolveMediaUrl(form.thumbnailUrl)}
                      alt="Thumbnail preview"
                      className="h-20 w-32 rounded-xl border border-white/15 object-cover"
                    />
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-500/10 px-4 py-2.5 text-xs font-semibold text-sky-200 hover:bg-blue-500/20">
                    {uploadingThumb ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>{uploadingThumb ? 'Uploading...' : 'Upload Thumbnail'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleThumbnailUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Multiple Screenshots Upload */}
              <div>
                <label className={labelClass}>Additional Screenshots</label>
                <div className="space-y-3">
                  {form.screenshots.length > 0 && (
                    <div className="flex flex-wrap gap-2.5">
                      {form.screenshots.map((shot, idx) => (
                        <div key={shot.url + idx} className="relative">
                          <img
                            src={resolveMediaUrl(shot.url)}
                            alt={`Screenshot ${idx + 1}`}
                            className="h-16 w-24 rounded-lg border border-white/15 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                screenshots: prev.screenshots.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove screenshot"
                            className="absolute -top-1.5 -right-1.5 rounded-full bg-rose-600 p-0.5 text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50">
                    {uploadingShots ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>{uploadingShots ? 'Uploading...' : 'Upload Screenshots (up to 6)'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleScreenshotsUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className={labelClass}>Technologies Used (comma-separated)</label>
                <input
                  type="text"
                  value={form.technologiesInput}
                  onChange={(e) => setForm({ ...form, technologiesInput: e.target.value })}
                  className={inputClass}
                  placeholder="React, Node.js, Express.js, MongoDB"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>GitHub URL</label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    className={inputClass}
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className={labelClass}>Live Demo URL</label>
                  <input
                    type="url"
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    className={inputClass}
                    placeholder="https://your-site.netlify.app"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Project Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className={inputClass}
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Development">In Development</option>
                    <option value="Details Pending">Details Pending</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Frontend Host</label>
                  <input
                    type="text"
                    value={form.frontendHost}
                    onChange={(e) => setForm({ ...form, frontendHost: e.target.value })}
                    className={inputClass}
                    placeholder="Netlify / Vercel"
                  />
                </div>
                <div>
                  <label className={labelClass}>Backend Host</label>
                  <input
                    type="text"
                    value={form.backendHost}
                    onChange={(e) => setForm({ ...form, backendHost: e.target.value })}
                    className={inputClass}
                    placeholder="Render"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Highlights (one per line)</label>
                <textarea
                  rows={2}
                  value={form.highlightsInput}
                  onChange={(e) => setForm({ ...form, highlightsInput: e.target.value })}
                  className={inputClass}
                  placeholder="REST API architecture&#10;MongoDB persistence"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded accent-blue-500"
                  />
                  <span>Featured Project</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="h-4 w-4 rounded accent-emerald-500"
                  />
                  <span>Publish on Public Portfolio</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingThumb || uploadingShots}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Project?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}" and its uploaded media?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
