import { useEffect, useState } from 'react';
import { ExternalLink, GitBranch, Star, Clock } from 'lucide-react';
import { GitHubIcon } from './SocialIcons';
import { usePortfolio } from '../context/PortfolioContext';

function extractGithubUsername(githubUrl) {
  if (!githubUrl) return 'include001';
  try {
    const parsed = new URL(githubUrl);
    const parts = parsed.pathname.split('/').filter(Boolean);
    return parts[0] || 'include001';
  } catch {
    return 'include001';
  }
}

export default function GitHubShowcase() {
  const { profile } = usePortfolio();
  const username = extractGithubUsername(profile.github);

  const [repos, setRepos] = useState([]);
  const [userInfo, setUserInfo] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | fallback

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    (async () => {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
            signal: controller.signal,
          }),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(
              username
            )}/repos?sort=updated&per_page=4`,
            { signal: controller.signal }
          ),
        ]);

        if (!userRes.ok || !reposRes.ok) {
          throw new Error('GitHub API unavailable');
        }

        const [userData, reposData] = await Promise.all([userRes.json(), reposRes.json()]);
        if (!active) return;

        setUserInfo(userData);
        setRepos(Array.isArray(reposData) ? reposData.filter((r) => !r.fork).slice(0, 4) : []);
        setStatus('ready');
      } catch {
        if (active) setStatus('fallback');
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [username]);

  return (
    <div className="mt-14 glass-panel rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] text-white">
            <GitHubIcon className="h-5 w-5" />
          </div>
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400">
              Open Source &amp; Code
            </span>
            <h3 className="font-display text-xl font-bold text-white">
              GitHub Repositories (@{username})
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {status === 'ready' && userInfo && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-300">
              {userInfo.public_repos} Public Repos
            </span>
          )}
          <a
            href={profile.github || `https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-blue-500/10 px-4 py-2 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-400/60 hover:bg-blue-500/20 hover:text-white"
          >
            <span>Visit GitHub Profile</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {status === 'loading' ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-white/8 bg-white/[0.02]"
            />
          ))}
        </div>
      ) : status === 'ready' && repos.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {repos.map((repo) => (
            <a
              key={repo.id}
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-white/8 bg-[#0b0e18]/75 p-4 transition-all hover:border-blue-400/40 hover:bg-[#101526]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-sky-400 shrink-0" />
                  <h4 className="font-display text-sm font-bold text-white group-hover:text-sky-300">
                    {repo.name}
                  </h4>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500 group-hover:text-sky-300" />
              </div>

              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                {repo.description || 'Repository source code and project documentation on GitHub.'}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-400">
                {repo.language && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-slate-200">
                    {repo.language}
                  </span>
                )}
                {repo.stargazers_count > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-amber-300" />
                    {repo.stargazers_count}
                  </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 text-slate-500">
                  <Clock className="h-3 w-3" />
                  {new Date(repo.updated_at).toLocaleDateString()}
                </span>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-5 text-sm text-slate-400">
          Explore source code, commit history, and active repositories directly on{' '}
          <a
            href={profile.github || `https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-300 underline-offset-4 hover:underline"
          >
            github.com/{username}
          </a>
          .
        </p>
      )}
    </div>
  );
}
