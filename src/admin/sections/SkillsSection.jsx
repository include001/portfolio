import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Loader2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  AdminLoadingState,
  ConfirmDeleteModal,
  inputClass,
  labelClass,
} from '../components/AdminUI';

const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Programming Languages',
  'Data Analytics',
  'Tools & Technologies',
  'Computer Science',
];

const ICONS = ['Layout', 'Server', 'Code2', 'Database', 'Terminal', 'Cpu', 'BarChart3', 'Wrench'];
const PROFICIENCY_LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced'];

const emptySkill = {
  name: '',
  category: 'Frontend Development',
  icon: 'Code2',
  proficiencyLabel: '',
  tag: '',
  displayOrder: 0,
  published: true,
};

export default function SkillsSection({ addToast }) {
  const { refreshPortfolio } = usePortfolio();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptySkill);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/admin/skills');
      setSkills(data.skills || []);
    } catch (err) {
      addToast(err.message || 'Failed to load skills', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptySkill, displayOrder: skills.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (skill) => {
    setEditingId(skill._id);
    setForm({
      name: skill.name || '',
      category: skill.category || 'Frontend Development',
      icon: skill.icon || 'Code2',
      proficiencyLabel: skill.proficiencyLabel || '',
      tag: skill.tag || '',
      displayOrder: skill.displayOrder ?? 0,
      published: skill.published !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('Skill name is required.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      icon: form.icon,
      proficiencyLabel: form.proficiencyLabel || null,
      tag: form.tag.trim(),
      displayOrder: Number(form.displayOrder) || 0,
      published: form.published,
    };

    try {
      if (editingId) {
        await apiRequest(`/api/admin/skills/${editingId}`, {
          method: 'PUT',
          body: payload,
        });
        addToast('Skill updated');
      } else {
        await apiRequest('/api/admin/skills', {
          method: 'POST',
          body: payload,
        });
        addToast('Skill added');
      }
      setModalOpen(false);
      await Promise.all([loadSkills(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to save skill', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (skill) => {
    try {
      await apiRequest(`/api/admin/skills/${skill._id}`, {
        method: 'PUT',
        body: {
          name: skill.name,
          category: skill.category,
          icon: skill.icon,
          proficiencyLabel: skill.proficiencyLabel || null,
          tag: skill.tag || '',
          displayOrder: skill.displayOrder ?? 0,
          published: !skill.published,
        },
      });
      addToast(skill.published ? 'Skill unpublished' : 'Skill published');
      await Promise.all([loadSkills(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to update skill', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/admin/skills/${deleteTarget._id}`, { method: 'DELETE' });
      addToast('Skill deleted');
      setDeleteTarget(null);
      await Promise.all([loadSkills(), refreshPortfolio()]);
    } catch (err) {
      addToast(err.message || 'Failed to delete skill', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AdminLoadingState label="Loading skills..." />;

  const filtered =
    filterCat === 'All' ? skills : skills.filter((s) => s.category === filterCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...SKILL_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors ${
                filterCat === cat
                  ? 'border border-sky-400/50 bg-blue-500/20 text-white'
                  : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-slate-400">
          No skills found in this category.
        </div>
      ) : (
        <div className="glass-panel overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Skill</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Proficiency Label</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {filtered.map((skill) => (
                  <tr key={skill._id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-400">
                      #{skill.displayOrder ?? 0}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-display font-semibold text-white">{skill.name}</p>
                      {skill.tag && (
                        <p className="font-mono text-[11px] text-slate-400">{skill.tag}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-300">{skill.category}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-sky-300">
                      {skill.proficiencyLabel || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                          skill.published
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {skill.published ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(skill)}
                          aria-label={`Edit ${skill.name}`}
                          className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:border-sky-400/50 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePublish(skill)}
                          aria-label={`Toggle publish for ${skill.name}`}
                          className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:border-violet-400/50 hover:text-white"
                        >
                          {skill.published ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(skill)}
                          aria-label={`Delete ${skill.name}`}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-lg rounded-3xl border border-white/15 bg-[#090c16] p-6 sm:p-8"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Skill' : 'Add Skill'}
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
                <label className={labelClass}>Skill Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. React"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                  >
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Icon</label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className={inputClass}
                  >
                    {ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Proficiency Label</label>
                  <select
                    value={form.proficiencyLabel}
                    onChange={(e) => setForm({ ...form, proficiencyLabel: e.target.value })}
                    className={inputClass}
                  >
                    {PROFICIENCY_LEVELS.map((lv) => (
                      <option key={lv || 'none'} value={lv}>
                        {lv || 'None (Use Tag)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Display Order</label>
                  <input
                    type="number"
                    min="0"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Subtitle / Tag (Optional)</label>
                <input
                  type="text"
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. Component Architecture"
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
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Add Skill'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Skill?"
        description={`Remove "${deleteTarget?.name}" from your skills list?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
