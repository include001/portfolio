import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './SocialIcons';
import { usePortfolio } from '../context/PortfolioContext';

const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar() {
  const { profile } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayedActiveId = isHomePage
    ? activeId
    : location.pathname.startsWith('/projects')
    ? 'projects'
    : '';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    if (!isHomePage) return undefined;
    const sections = navLinks
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0.05,
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [isHomePage]);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMobileOpen(false);
    if (!isHomePage) {
      navigate(id === 'home' ? '/' : `/#${id}`);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#070910]/80 py-3 backdrop-blur-xl shadow-[0_12px_40px_-15px_rgba(0,0,0,0.85)]'
          : 'bg-transparent py-5'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        {/* Brand mark */}
        <a
          href="/#home"
          onClick={(e) => handleNavClick(e, 'home')}
          className="group inline-flex items-center gap-2.5 focus-visible:rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/35 bg-blue-500/10 font-display text-sm font-bold tracking-wider text-sky-300 transition-all duration-300 group-hover:border-sky-400/60 group-hover:shadow-[0_0_20px_rgba(56,189,248,0.3)]">
            {profile.initials}
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-tight text-slate-100 sm:inline-block">
            {profile.name}
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1.5 backdrop-blur-md md:flex">
          {navLinks.map((link) => {
            const isActive = displayedActiveId === link.id;
            return (
              <li key={link.id}>
                <a
                  href={`/#${link.id}`}
                  onClick={(e) => handleNavClick(e, link.id)}
                  className={`relative block rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full border border-blue-400/35 bg-gradient-to-r from-blue-500/25 to-violet-500/25 shadow-[0_0_20px_rgba(59,130,246,0.22)]"
                    />
                  )}
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right quick actions + Mobile toggle */}
        <div className="flex items-center gap-2.5">
          <a
            href="/#resume"
            onClick={(e) => handleNavClick(e, 'resume')}
            className="hidden rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 font-mono text-xs font-medium tracking-wide text-slate-200 transition-all hover:border-sky-400/50 hover:bg-blue-500/15 hover:text-white md:inline-flex"
          >
            Resume
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition-colors hover:border-blue-400/40 hover:text-white md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Responsive mobile drawer + backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-[68px] -z-10 bg-black/60 backdrop-blur-sm md:hidden"
              aria-hidden="true"
            />
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="mx-4 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e18]/95 p-4 backdrop-blur-2xl shadow-2xl md:hidden"
            >
              <div className="mb-3 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Open to Internships
                </span>
                <div className="flex items-center gap-2">
                  {profile.github && (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub Profile"
                      className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:text-white"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {profile.linkedin && (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn Profile"
                      className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:text-white"
                    >
                      <LinkedInIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {profile.instagram && (
                    <a
                      href={profile.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram Profile"
                      className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:text-white"
                    >
                      <InstagramIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <ul className="flex flex-col gap-1">
                {navLinks.map((link) => {
                  const isActive = displayedActiveId === link.id;
                  return (
                    <li key={link.id}>
                      <a
                        href={`/#${link.id}`}
                        onClick={(e) => handleNavClick(e, link.id)}
                        className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                          isActive
                            ? 'border border-blue-400/30 bg-gradient-to-r from-blue-500/20 to-violet-500/20 text-white'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span>{link.label}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                        )}
                      </a>
                    </li>
                  );
                })}
                <li className="mt-2 border-t border-white/10 pt-2">
                  <a
                    href="/#resume"
                    onClick={(e) => handleNavClick(e, 'resume')}
                    className="flex items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-sky-300"
                  >
                    View &amp; Download Resume
                  </a>
                </li>
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
