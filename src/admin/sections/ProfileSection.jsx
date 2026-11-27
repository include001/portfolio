import { useCallback, useEffect, useState } from 'react';
import { Loader2, Save, Upload } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../../lib/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { AdminLoadingState, inputClass, labelClass } from '../components/AdminUI';

export default function ProfileSection({ addToast }) {
  const { refreshPortfolio } = usePortfolio();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/admin/profile');
      const p = data.profile || {};
      setForm({
        name: p.name || '',
        initials: p.initials || 'RKV',
        title: p.title || '',
        heroRole: p.heroRole || '',
        heroSubtitle: p.heroSubtitle || '',
        heroIntro: p.heroIntro || '',
        aboutMe: p.aboutMe || '',
        careerGoal: p.careerGoal || '',
        email: p.email || '',
        location: p.location || '',
        college: p.college || '',
        collegeUrl: p.collegeUrl || 'https://ddugu.ac.in/',
        degree: p.degree || '',
        academicYear: p.academicYear || '',
        educationStatus: p.educationStatus || '',
        github: p.github || '',
        linkedin: p.linkedin || '',
        instagram: p.instagram || 'https://www.instagram.com/4507rajkumar/',
        photoUrl: p.photoUrl || '/assets/images/profile-cutout.png',
        photoPublicId: p.photoPublicId || null,
      });
    } catch (err) {
      addToast(err.message || 'Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      addToast('Profile photo must be JPG, JPEG, PNG, or WebP.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Profile photo must be 5MB or less.', 'error');
      return;
    }

    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('folder', 'profile');
      fd.append('file', file);
      const data = await apiRequest('/api/admin/upload/image', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setForm((prev) => ({
        ...prev,
        photoUrl: data.asset.url,
        photoPublicId: data.asset.publicId,
      }));
      addToast('Profile photo uploaded. Click Save Profile to publish.');
    } catch (err) {
      addToast(err.message || 'Photo upload failed', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.title.trim() || !form.email.trim()) {
      addToast('Full Name, Professional Title, and Email are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      await apiRequest('/api/admin/profile', {
        method: 'PUT',
        body: {
          ...form,
          name: form.name.trim(),
          title: form.title.trim(),
          email: form.email.trim(),
        },
      });
      addToast('Profile updated and synced with public portfolio');
      await refreshPortfolio();
    } catch (err) {
      addToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <AdminLoadingState label="Loading profile editor..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Photo & Core Identity */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-bold text-white">Identity &amp; Profile Photo</h2>
        <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-32 w-28 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0a0d17]">
            <img
              src={resolveMediaUrl(form.photoUrl)}
              alt="Profile preview"
              className="h-full w-full object-contain object-bottom pt-1"
            />
          </div>

          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-slate-400">
              Upload a new JPG, PNG, or WebP portrait (transparent PNG recommended for seamless dark blending).
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-500/10 px-4 py-2.5 text-xs font-semibold text-sky-200 hover:bg-blue-500/20">
              {uploadingPhoto ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{uploadingPhoto ? 'Uploading...' : 'Change Profile Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Professional Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Primary Role</label>
            <input
              type="text"
              value={form.heroRole}
              onChange={(e) => setForm({ ...form, heroRole: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hero Secondary Tagline</label>
            <input
              type="text"
              value={form.heroSubtitle}
              onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-4">
          <label className={labelClass}>Short Introduction (Hero)</label>
          <textarea
            rows={2}
            value={form.heroIntro}
            onChange={(e) => setForm({ ...form, heroIntro: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="mt-4">
          <label className={labelClass}>About Me (Editorial Bio)</label>
          <textarea
            rows={3}
            value={form.aboutMe}
            onChange={(e) => setForm({ ...form, aboutMe: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="mt-4">
          <label className={labelClass}>Career Goal</label>
          <textarea
            rows={2}
            value={form.careerGoal}
            onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* Education & Social Links */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-bold text-white">
          Contact, Education &amp; Social Links
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>College / University</label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>College / University URL</label>
            <input
              type="url"
              value={form.collegeUrl}
              onChange={(e) => setForm({ ...form, collegeUrl: e.target.value })}
              className={inputClass}
              placeholder="https://ddugu.ac.in/"
            />
          </div>
          <div>
            <label className={labelClass}>Degree</label>
            <input
              type="text"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Current Academic Year</label>
            <input
              type="text"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              className={inputClass}
              placeholder="e.g. 3rd Year"
            />
          </div>
          <div>
            <label className={labelClass}>Education Status</label>
            <input
              type="text"
              value={form.educationStatus}
              onChange={(e) => setForm({ ...form, educationStatus: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>GitHub URL</label>
            <input
              type="url"
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Instagram URL</label>
            <input
              type="url"
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              className={inputClass}
              placeholder="https://www.instagram.com/4507rajkumar/"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-white/10 pt-5">
          <button
            type="submit"
            disabled={saving || uploadingPhoto}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
