import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Github,
  Globe,
  MapPin,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  GITHUB_FALLBACK_PROFILE,
  PROJECT_CATEGORIES,
  PROJECTS,
  ProjectCategory,
  ProjectItem,
  ProjectSortKey,
} from '../data/portfolioData';
import { filterAndSortProjects } from '../utils/portfolioLogic';
import {
  GitHubLiveProfilePayload,
  filterGitHubRepos,
} from '../utils/githubHelpers';
import { ProjectVisual } from './ProjectVisual';

interface ProjectsViewProps {
  onSelectProject: (project: ProjectItem) => void;
}

const HEATMAP_COLORS = [
  'bg-zinc-200/80 dark:bg-zinc-800/80',
  'bg-emerald-200 dark:bg-emerald-950/90',
  'bg-emerald-400 dark:bg-emerald-700/85',
  'bg-emerald-500 dark:bg-emerald-500',
  'bg-emerald-600 dark:bg-emerald-400',
];

export function ProjectsView({ onSelectProject }: ProjectsViewProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ProjectSortKey>('newest');

  // Live GitHub (@zakiatha) profile & repos state
  const [githubData, setGithubData] = useState<GitHubLiveProfilePayload>(
    GITHUB_FALLBACK_PROFILE
  );
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [repoLangFilter, setRepoLangFilter] = useState<string>('Semua');
  const [onlyLiveDemo, setOnlyLiveDemo] = useState<boolean>(false);
  const [showAllRepos, setShowAllRepos] = useState<boolean>(false);

  const loadGitHubProfile = async (forceRefresh = false) => {
    setSyncingGithub(true);
    try {
      const url = forceRefresh
        ? '/api/github/profile?refresh=1'
        : '/api/github/profile';
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as GitHubLiveProfilePayload;
        if (data?.user?.login && Array.isArray(data.repos)) {
          setGithubData(data);
        }
      }
    } catch {
      // Keep accurate snapshot seamlessly if offline
    } finally {
      setSyncingGithub(false);
    }
  };

  useEffect(() => {
    void loadGitHubProfile(false);
  }, []);

  const visibleProjects = useMemo(
    () => filterAndSortProjects(PROJECTS, activeCategory, searchQuery, sortBy),
    [activeCategory, searchQuery, sortBy]
  );

  const repoLanguages = useMemo(() => {
    const langs = githubData.languageStats.map((l) => l.name);
    return ['Semua', ...langs];
  }, [githubData.languageStats]);

  const filteredGithubRepos = useMemo(
    () => filterGitHubRepos(githubData.repos, repoLangFilter, onlyLiveDemo),
    [githubData.repos, repoLangFilter, onlyLiveDemo]
  );

  const displayedGithubRepos = showAllRepos
    ? filteredGithubRepos
    : filteredGithubRepos.slice(0, 6);

  const handleResetFilters = () => {
    setActiveCategory('Semua');
    setSearchQuery('');
    setSortBy('newest');
  };

  const memberSinceYear = (() => {
    const d = new Date(githubData.user.createdAt);
    return Number.isNaN(d.getTime()) ? '2024' : String(d.getUTCFullYear());
  })();

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-8 sm:pt-12 short-landscape:px-5 short-landscape:pt-4">
      {/* Friendly Page Opening */}
      <div className="flex flex-col justify-between gap-3.5 border-b border-zinc-200 pb-5 dark:border-zinc-800/90 sm:gap-4 sm:pb-8 md:flex-row md:items-end short-landscape:pb-4">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 sm:text-xs">
            Terhubung Langsung ke GitHub · @{githubData.user.login}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-4xl short-landscape:text-2xl">
            Proyek Terbangun & GitHub Zakiatha
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:mt-3 sm:text-base">
            Seluruh repositori di bawah ini tersambung langsung dengan akun{' '}
            <a
              href={githubData.user.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
            >
              github.com/{githubData.user.login}
            </a>
            —lengkap dengan tombol buka aplikasi live di Vercel serta penjelasan fitur yang ramah untuk pengunjung baru.
          </p>
        </div>

        <a
          href={githubData.user.htmlUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[40px] items-center justify-center gap-2 self-start rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 whitespace-nowrap sm:min-h-[44px] sm:px-4 sm:py-2.5 sm:text-sm md:self-auto"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          <span>Buka github.com/zakiatha</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      {/* ================================================================= */}
      {/* LIVE GITHUB LANDING SHOWCASE (https://github.com/zakiatha)        */}
      {/* ================================================================= */}
      <section
        aria-labelledby="github-landing-heading"
        data-testid="github-landing-section"
        data-github-source={githubData.source}
        className="mt-5 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-[#111217] sm:mt-8"
      >
        {/* Top GitHub Profile Header + Live Stats + Contribution Heatmap */}
        <div className="grid grid-cols-1 gap-5 p-4 sm:gap-8 sm:p-8 lg:grid-cols-12 short-landscape:grid-cols-12 short-landscape:gap-5 short-landscape:p-4">
          {/* Left: Real GitHub Avatar, Identity & Real Language Composition */}
          <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:col-span-5 short-landscape:col-span-5">
            <div>
              <div className="flex items-center gap-3 sm:gap-4">
                {!avatarFailed && githubData.user.avatarUrl ? (
                  <img
                    src={githubData.user.avatarUrl}
                    alt={`Foto profil GitHub ${githubData.user.login}`}
                    onError={() => setAvatarFailed(true)}
                    className="h-12 w-12 shrink-0 rounded-xl border border-zinc-200 object-cover shadow-sm dark:border-zinc-700 sm:h-16 sm:w-16 sm:rounded-2xl"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 font-display text-base font-bold text-white shadow-sm sm:h-16 sm:w-16 sm:rounded-2xl sm:text-lg">
                    ZK
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="github-landing-heading"
                      className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:text-xl"
                    >
                      {githubData.user.name}
                    </h2>
                    <a
                      href={githubData.user.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="tabular-nums-mono rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-blue-600 hover:underline dark:bg-zinc-800 dark:text-blue-400"
                    >
                      @{githubData.user.login}
                    </a>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                    <span>{githubData.user.location}</span>
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {githubData.user.bio}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href={`${githubData.user.htmlUrl}?tab=repositories`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-blue-500 hover:text-blue-600 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
                >
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Semua Repo di GitHub</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => void loadGitHubProfile(true)}
                  disabled={syncingGithub}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-60 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${syncingGithub ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{syncingGithub ? 'Menyinkronkan...' : 'Sinkronkan GitHub'}</span>
                </button>
              </div>
            </div>

            {/* Real Language Breakdown Bar */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Komposisi Bahasa di GitHub (@{githubData.user.login})
                </span>
                <span className="tabular-nums-mono text-zinc-400 dark:text-zinc-500">
                  {githubData.languageStats.length} bahasa
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                {githubData.languageStats.map((lang) => (
                  <div
                    key={lang.name}
                    style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                    title={`${lang.name} (${lang.percent}% · ${lang.count} repo)`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                {githubData.languageStats.map((lang) => (
                  <span key={lang.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: lang.color }}
                      aria-hidden="true"
                    />
                    <span>{lang.name}</span>
                    <span className="tabular-nums-mono text-zinc-400 dark:text-zinc-500">
                      {lang.percent}%
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Real GitHub Counters + Activity Heatmap */}
          <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:col-span-7 short-landscape:col-span-7">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <div className="rounded-xl border border-zinc-200/90 bg-[#FAFAFB] p-2.5 dark:border-zinc-800 dark:bg-[#161820] sm:p-3.5">
                <p className="tabular-nums-mono font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:text-xl">
                  {githubData.user.publicRepos}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                  Repositori Publik
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200/90 bg-[#FAFAFB] p-2.5 dark:border-zinc-800 dark:bg-[#161820] sm:p-3.5">
                <p className="tabular-nums-mono font-display text-lg font-semibold text-emerald-600 dark:text-emerald-400 sm:text-xl">
                  {githubData.user.liveDemoCount}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                  Web Live (Vercel)
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200/90 bg-[#FAFAFB] p-2.5 dark:border-zinc-800 dark:bg-[#161820] sm:p-3.5">
                <p className="tabular-nums-mono font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:text-xl">
                  {githubData.languageStats.length}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                  Bahasa Utama
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200/90 bg-[#FAFAFB] p-2.5 dark:border-zinc-800 dark:bg-[#161820] sm:p-3.5">
                <p className="tabular-nums-mono font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:text-xl">
                  {memberSinceYear}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                  Aktif Sejak
                </p>
              </div>
            </div>

            {/* Activity Heatmap derived from real repo push timestamps */}
            <div className="rounded-xl border border-zinc-200/90 bg-[#FAFAFB] p-3 dark:border-zinc-800 dark:bg-[#161820] sm:p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  Jejak Update Repositori GitHub (18 Minggu Terakhir)
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span>Santai</span>
                  {HEATMAP_COLORS.map((cls, idx) => (
                    <span
                      key={idx}
                      className={`h-2.5 w-2.5 rounded-[3px] ${cls}`}
                      aria-hidden="true"
                    />
                  ))}
                  <span>Aktif</span>
                </div>
              </div>

              <div
                className="grid grid-flow-col gap-1 overflow-x-auto pb-1"
                aria-label="Grafik aktivitas repositori GitHub Zakiatha"
              >
                {githubData.activityWeeks.map((week, weekIdx) => (
                  <div key={weekIdx} className="grid grid-rows-7 gap-1">
                    {week.map((level, dayIdx) => (
                      <span
                        key={dayIdx}
                        className={`h-3 w-3 rounded-[3px] ${HEATMAP_COLORS[level] ?? HEATMAP_COLORS[0]}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Explorer of ALL Real GitHub Repositories */}
        <div className="border-t border-zinc-200 bg-[#FAFAFB]/75 px-4 py-4 dark:border-zinc-800 dark:bg-[#0D0E13]/80 sm:px-8 sm:py-6">
          <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 sm:text-sm">
              <BookMarked className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
              <span>
                Daftar Repositori Asli di GitHub ({filteredGithubRepos.length} dari{' '}
                {githubData.repos.length})
              </span>
            </div>

            {/* Interactive Repo Filter Controls (single-line swipeable on mobile) */}
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              <button
                type="button"
                onClick={() => setOnlyLiveDemo((prev) => !prev)}
                aria-pressed={onlyLiveDemo}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer sm:text-xs ${
                  onlyLiveDemo
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#13141B] dark:text-zinc-300'
                }`}
              >
                <Globe className="h-3 w-3" aria-hidden="true" />
                <span>Ada Live Demo ({githubData.user.liveDemoCount})</span>
              </button>

              {repoLanguages.map((lang) => {
                const active = repoLangFilter === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setRepoLangFilter(lang)}
                    aria-pressed={active}
                    className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer sm:text-xs ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#13141B] dark:text-zinc-300'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="mt-3.5 grid grid-cols-1 gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-3 short-landscape:grid-cols-2"
            data-testid="github-repos-grid"
          >
            {displayedGithubRepos.map((repo) => (
              <div
                key={repo.fullName}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-3.5 transition-colors hover:border-blue-500/60 dark:border-zinc-800 dark:bg-[#13141B] dark:hover:border-blue-500/50 sm:p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate font-mono text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {repo.name}
                    </a>
                    <span className="shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
                      {repo.updatedLabel}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {repo.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: repo.languageColor }}
                      aria-hidden="true"
                    />
                    <span>{repo.language}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {repo.homepage && (
                      <a
                        href={repo.homepage}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    )}
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-white"
                    >
                      <span>Kode</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredGithubRepos.length > 6 && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllRepos((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-blue-500 hover:text-blue-600 dark:border-zinc-700 dark:bg-[#13141B] dark:text-zinc-200 dark:hover:border-blue-500 dark:hover:text-blue-400 cursor-pointer"
              >
                {showAllRepos ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tampilkan Lebih Ringkas</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Lihat Semua {filteredGithubRepos.length} Repositori GitHub</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* BUILT PROJECTS EXPLORER (HIGHLIGHTING REAL BUILT FEATURES)        */}
      {/* ================================================================= */}
      <div className="mt-9 flex flex-col justify-between gap-2.5 sm:mt-14 sm:flex-row sm:items-end sm:gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
            Sorotan Isi & Fitur Proyek Pilihan
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 sm:mt-1.5 sm:text-sm">
            Enam proyek utama dari GitHub Zakiatha yang dirangkum dengan bahasa sederhana supaya langsung jelas fungsi dan hasilnya.
          </p>
        </div>

        <p className="tabular-nums-mono text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap sm:text-xs">
          Menampilkan {visibleProjects.length} dari {PROJECTS.length} proyek pilihan
        </p>
      </div>

      {/* Friendly Filter, Search & Sort Controls */}
      <div className="mt-4 flex flex-col gap-3 sm:mt-6 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter kategori proyek"
          className="no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#121215] sm:flex-wrap sm:overflow-visible"
        >
          {PROJECT_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5 sm:py-2 ${
                  isSelected
                    ? 'text-zinc-950 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="project-category-indicator"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-zinc-800"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-row items-center gap-2 sm:gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 sm:left-3.5 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari proyek, Supabase, Rust..."
              aria-label="Cari proyek, fitur, atau teknologi"
              className="h-9 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-100 dark:placeholder:text-zinc-500 sm:h-10 sm:pl-10 sm:pr-9 sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer sm:right-2.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="relative w-32 shrink-0 sm:w-auto">
            <label className="sr-only" htmlFor="projects-sort-select">
              Urutkan proyek
            </label>
            <select
              id="projects-sort-select"
              aria-label="Urutkan proyek"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as ProjectSortKey)}
              className="h-9 w-full appearance-none rounded-xl border border-zinc-200 bg-white pl-3 pr-8 text-xs font-medium text-zinc-800 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-200 cursor-pointer sm:h-10 sm:pl-3.5 sm:pr-9 sm:text-sm"
            >
              <option value="newest">Terbaru</option>
              <option value="impact">Paling Utama</option>
              <option value="title">Nama A–Z</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 sm:right-3 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Spacious Feature-Highlighted Project Cards */}
      {visibleProjects.length > 0 ? (
        <motion.div
          layout
          className="mt-5 grid grid-cols-1 gap-5 sm:mt-8 sm:gap-8 md:grid-cols-2 short-landscape:grid-cols-2"
          data-testid="projects-grid"
        >
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -3 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-[#121318]"
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  aria-label={`Buka detail lengkap ${project.title}`}
                  className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 cursor-pointer"
                >
                  <ProjectVisual project={project} aspectClass="aspect-[16/9]" />
                </button>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
                      <span className="font-medium text-blue-600 dark:text-blue-400">
                        {project.category} ·{' '}
                        <span className="tabular-nums-mono">{project.year}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-zinc-500 dark:text-zinc-400">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: project.languageColor }}
                          aria-hidden="true"
                        />
                        <span>{project.language}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="mt-2 block text-left focus-visible:outline-none focus-visible:underline cursor-pointer sm:mt-2.5"
                    >
                      <h3 className="font-display text-lg font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400 sm:text-xl">
                        {project.title}
                      </h3>
                    </button>

                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:mt-1.5 sm:text-sm">
                      {project.summary}
                    </p>

                    {/* Friendly "Who is this for?" Callout */}
                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50/70 px-3.5 py-2.5 text-xs text-zinc-700 dark:bg-blue-950/30 dark:text-zinc-300">
                      <Users
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                          Cocok untuk:{' '}
                        </strong>
                        {project.forWho}
                      </span>
                    </div>

                    {/* Highlighted Built Features List */}
                    <div className="mt-5">
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-200">
                        Isi & fitur yang sudah dibangun:
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {project.highlights.slice(0, 3).map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Bottom Metrics & Real GitHub + Live Vercel Links */}
                  <div className="mt-6 space-y-4 border-t border-zinc-200 pt-5 dark:border-zinc-800">
                    <div className="grid grid-cols-3 gap-3">
                      {project.metrics.map((metric) => (
                        <div key={metric.label}>
                          <p className="tabular-nums-mono text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                            {metric.value}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
                            {metric.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white whitespace-nowrap"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>GitHub</span>
                        </a>

                        {project.hasLiveDemo && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300 whitespace-nowrap"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Live Web</span>
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap cursor-pointer"
                      >
                        <span>Detail Lengkap</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div
          className="mt-10 rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center dark:border-zinc-800 dark:bg-[#121215]"
          data-testid="projects-empty-state"
        >
          <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
            Belum ada proyek yang cocok
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            Pencarian &ldquo;{searchQuery}&rdquo; di kategori {activeCategory} tidak menemukan hasil. Yuk tampilkan lagi semua proyek Zakiatha.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            Tampilkan Semua Proyek
          </button>
        </div>
      )}
    </div>
  );
}
