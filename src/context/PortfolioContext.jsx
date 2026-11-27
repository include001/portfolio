import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, resolveMediaUrl } from '../lib/api';
import { profile as fallbackProfile } from '../data/profile';
import { projects as fallbackProjects } from '../data/projects';
import { certificates as fallbackCertificates } from '../data/certificates';
import { skillCategories as fallbackSkillCategories } from '../data/skills';

const PortfolioContext = createContext(null);

const CATEGORY_META = {
  'Frontend Development': {
    id: 'frontend',
    subtitle: 'Responsive UI & interactive web interfaces',
    accent: 'blue',
    icon: 'Layout',
  },
  'Backend Development': {
    id: 'backend',
    subtitle: 'Server logic, REST APIs & persistence',
    accent: 'violet',
    icon: 'Server',
  },
  'Programming Languages': {
    id: 'programming',
    subtitle: 'Core general-purpose & systems languages',
    accent: 'blue',
    icon: 'Code2',
  },
  'Computer Science': {
    id: 'cs',
    subtitle: 'Algorithmic efficiency & foundational logic',
    accent: 'violet',
    icon: 'Cpu',
  },
  'Data Analytics': {
    id: 'analytics',
    subtitle: 'Learning & developing specialization',
    accent: 'blue',
    icon: 'BarChart3',
  },
  'Tools & Technologies': {
    id: 'tools',
    subtitle: 'Development workflow & tooling',
    accent: 'violet',
    icon: 'Wrench',
  },
};

function normalizeProfile(apiProfile) {
  if (!apiProfile) return fallbackProfile;
  return {
    ...fallbackProfile,
    ...apiProfile,
    photoUrl: resolveMediaUrl(apiProfile.photoUrl || fallbackProfile.photoUrl),
    aboutPhotoUrl: resolveMediaUrl(
      apiProfile.aboutPhotoUrl || apiProfile.photoUrl || fallbackProfile.aboutPhotoUrl
    ),
    resumeUrl: resolveMediaUrl(apiProfile.resumeUrl || fallbackProfile.resumeUrl),
    education: {
      degree: apiProfile.degree || fallbackProfile.education.degree,
      institution: apiProfile.college || fallbackProfile.education.institution,
      institutionUrl:
        apiProfile.collegeUrl || fallbackProfile.education.institutionUrl || 'https://ddugu.ac.in/',
      location: apiProfile.location || fallbackProfile.education.location,
      status: apiProfile.academicYear
        ? `${apiProfile.educationStatus || 'Pursuing'} (${apiProfile.academicYear})`
        : apiProfile.educationStatus || fallbackProfile.education.status,
    },
    developmentApproach:
      apiProfile.developmentApproach?.length > 0
        ? apiProfile.developmentApproach
        : fallbackProfile.developmentApproach,
    learningJourney:
      apiProfile.learningJourney?.length > 0
        ? apiProfile.learningJourney
        : fallbackProfile.learningJourney,
  };
}

function normalizeProjects(apiProjects) {
  if (!Array.isArray(apiProjects)) return fallbackProjects;
  return apiProjects.map((p) => ({
    ...p,
    id: p._id || p.slug || p.id,
    image: resolveMediaUrl(p.thumbnailUrl || p.image || '/assets/projects/mern-todo-placeholder.svg'),
    screenshots: (p.screenshots || []).map((s) => ({
      ...s,
      url: resolveMediaUrl(s.url),
    })),
    deployment:
      p.deployment && (p.deployment.frontend || p.deployment.backend)
        ? p.deployment
        : null,
  }));
}

function normalizeCertificates(apiCerts) {
  if (!Array.isArray(apiCerts)) return fallbackCertificates;
  return apiCerts.map((c) => ({
    ...c,
    id: c._id || c.id,
    image: resolveMediaUrl(c.imageUrl || c.image || ''),
    pdfUrl: resolveMediaUrl(c.pdfUrl || ''),
  }));
}

function groupSkills(apiSkills) {
  if (!Array.isArray(apiSkills)) return fallbackSkillCategories;

  const orderedCategories = Object.keys(CATEGORY_META);
  const grouped = new Map();

  for (const catName of orderedCategories) {
    grouped.set(catName, []);
  }

  for (const skill of apiSkills) {
    if (!grouped.has(skill.category)) {
      grouped.set(skill.category, []);
    }
    grouped.get(skill.category).push({
      id: skill._id || skill.name,
      name: skill.name,
      icon: skill.icon || 'Code2',
      proficiencyLabel: skill.proficiencyLabel || null,
      tag: skill.tag || skill.proficiencyLabel || 'Core Stack',
      proficiency: null,
    });
  }

  const result = [];
  for (const [title, skills] of grouped.entries()) {
    if (skills.length === 0) continue;
    const meta = CATEGORY_META[title] || {
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      subtitle: 'Technical capabilities',
      accent: 'blue',
      icon: 'Code2',
    };
    result.push({
      id: meta.id,
      title,
      subtitle: meta.subtitle,
      accent: meta.accent,
      icon: meta.icon,
      skills,
    });
  }

  return result;
}

export function PortfolioProvider({ children }) {
  const [profile, setProfile] = useState(fallbackProfile);
  const [projects, setProjects] = useState(fallbackProjects);
  const [certificates, setCertificates] = useState(fallbackCertificates);
  const [skillCategories, setSkillCategories] = useState(fallbackSkillCategories);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);
  const [error, setError] = useState(null);

  const refreshPortfolio = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest('/api/portfolio');
      setProfile(normalizeProfile(data.profile));
      setProjects(normalizeProjects(data.projects));
      setCertificates(normalizeCertificates(data.certificates));
      setSkillCategories(groupSkills(data.skills));
      setApiConnected(true);
    } catch (err) {
      // Keep graceful fallback data rendered if API is unavailable offline
      setApiConnected(false);
      setError(err.message || 'Unable to reach portfolio API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        projects,
        certificates,
        skillCategories,
        loading,
        apiConnected,
        error,
        refreshPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
