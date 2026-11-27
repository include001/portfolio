import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, ArrowUp } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './SocialIcons';
import { usePortfolio } from '../context/PortfolioContext';

const CURRENT_YEAR = new Date().getFullYear();

const footerLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
];

export default function Footer() {
  const { profile } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();
  const year = CURRENT_YEAR;

  const scrollTo = (e, id) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate(id === 'home' ? '/' : `/#${id}`);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-white/10 bg-[#05060a]/90 pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/35 bg-blue-500/10 font-display text-sm font-bold text-sky-300">
                {profile.initials}
              </span>
              <div>
                <p className="font-display text-lg font-bold text-white">{profile.name}</p>
                <p className="font-mono text-xs text-slate-400">{profile.heroRole}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-400">
              Designed &amp; Built with passion by {profile.name}.
            </p>
          </div>

          {/* Quick Nav */}
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
            {footerLinks.map((item) => (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => scrollTo(e, item.id)}
                className="text-sm text-slate-400 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Socials & Back to top */}
          <div className="flex items-center gap-3">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors hover:border-violet-400/50 hover:text-white"
            >
              <LinkedInIcon className="h-4 w-4" />
            </a>
            {profile.instagram && (
              <a
                href={profile.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href="/#home"
              onClick={(e) => scrollTo(e, 'home')}
              aria-label="Back to top"
              className="ml-2 flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-sky-300 transition-colors hover:bg-blue-500/20"
            >
              <ArrowUp className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/8 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {profile.name}. All rights reserved.
          </p>
          <p className="font-mono">
            <a
              href={profile.education.institutionUrl || 'https://ddugu.ac.in/'}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 transition-colors hover:text-sky-300 hover:underline"
            >
              {profile.education.institution}
            </a>{' '}
            &middot; {profile.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
