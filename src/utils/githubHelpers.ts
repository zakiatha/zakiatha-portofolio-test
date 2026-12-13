export interface GitHubRepoSummary {
  id: number;
  name: string;
  fullName: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  isFork: boolean;
  htmlUrl: string;
  homepage: string | null;
  pushedAt: string;
  createdAt: string;
  updatedLabel: string;
  sizeKb: number;
  topics: string[];
}

export interface GitHubLanguageShare {
  name: string;
  count: number;
  percent: number;
  color: string;
}

export interface GitHubLiveProfilePayload {
  source: 'live' | 'snapshot';
  fetchedAt: string;
  user: {
    login: string;
    name: string;
    avatarUrl: string;
    bio: string;
    location: string;
    htmlUrl: string;
    publicRepos: number;
    followers: number;
    following: number;
    createdAt: string;
    liveDemoCount: number;
    totalStars: number;
    totalForks: number;
  };
  languageStats: GitHubLanguageShare[];
  activityWeeks: number[][];
  repos: GitHubRepoSummary[];
}

export const GITHUB_LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Rust: '#DEA584',
  Python: '#3572A5',
  Go: '#00ADD8',
  PLpgSQL: '#336790',
  Dockerfile: '#384D54',
  Lainnya: '#94A3B8',
};

export function getLanguageColor(language: string | null | undefined): string {
  if (!language) return GITHUB_LANGUAGE_COLORS.Lainnya;
  return GITHUB_LANGUAGE_COLORS[language] ?? GITHUB_LANGUAGE_COLORS.Lainnya;
}

/**
 * Strictly validates that an external URL uses http:// or https://.
 */
export function sanitizeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Computes percentage distribution across repository primary languages.
 */
export function computeLanguageDistribution(
  repos: Pick<GitHubRepoSummary, 'language'>[]
): GitHubLanguageShare[] {
  const counts = new Map<string, number>();
  let total = 0;

  for (const repo of repos) {
    const lang = repo.language?.trim();
    if (!lang || lang === 'Lainnya') continue;
    counts.set(lang, (counts.get(lang) ?? 0) + 1);
    total += 1;
  }

  if (total === 0) return [];

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const raw = sorted.map(([name, count]) => ({
    name,
    count,
    percent: Math.max(1, Math.round((count / total) * 100)),
    color: getLanguageColor(name),
  }));

  // Normalize so percentages sum cleanly to 100
  const sum = raw.reduce((acc, item) => acc + item.percent, 0);
  if (sum !== 100 && raw.length > 0) {
    raw[0].percent = Math.max(1, raw[0].percent + (100 - sum));
  }

  return raw;
}

/**
 * Formats an ISO timestamp into friendly Indonesian relative or short month/year labels.
 */
export function formatRelativeDateId(
  isoDate: string,
  now: Date = new Date()
): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Baru diperbarui';

  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Hari ini';
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari lalu`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu lalu`;

  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/**
 * Builds an 18-week x 7-day activity intensity matrix (0..4) grounded in real repo push dates.
 */
export function buildRepoActivityGrid(
  repos: Pick<GitHubRepoSummary, 'pushedAt' | 'createdAt' | 'sizeKb'>[],
  weeksCount = 18,
  now: Date = new Date()
): number[][] {
  const totalDays = weeksCount * 7;
  const buckets = new Array<number>(totalDays).fill(0);
  const nowMs = now.getTime();
  const dayMs = 1000 * 60 * 60 * 24;

  for (const repo of repos) {
    const timestamps = [repo.pushedAt, repo.createdAt];
    for (const ts of timestamps) {
      const time = new Date(ts).getTime();
      if (Number.isNaN(time)) continue;
      const daysAgo = Math.floor((nowMs - time) / dayMs);
      if (daysAgo >= 0 && daysAgo < totalDays) {
        const idx = totalDays - 1 - daysAgo;
        const boost = repo.sizeKb > 500 ? 3 : 2;
        buckets[idx] = Math.min(4, buckets[idx] + boost);
        // Represent multi-day sprint around each real push date
        if (idx - 1 >= 0) buckets[idx - 1] = Math.min(4, Math.max(buckets[idx - 1], 2));
        if (idx - 2 >= 0) buckets[idx - 2] = Math.min(4, Math.max(buckets[idx - 2], 1));
      }
    }
  }

  const weeks: number[][] = [];
  for (let w = 0; w < weeksCount; w++) {
    weeks.push(buckets.slice(w * 7, w * 7 + 7));
  }
  return weeks;
}

/**
 * Filters GitHub repositories cleanly by language and live-demo availability.
 */
export function filterGitHubRepos(
  repos: GitHubRepoSummary[],
  languageFilter: string,
  onlyWithLiveDemo: boolean
): GitHubRepoSummary[] {
  return repos.filter((repo) => {
    if (onlyWithLiveDemo && !repo.homepage) {
      return false;
    }
    if (languageFilter !== 'Semua' && repo.language !== languageFilter) {
      return false;
    }
    return true;
  });
}
