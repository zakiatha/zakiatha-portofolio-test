import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRepoActivityGrid,
  computeLanguageDistribution,
  filterGitHubRepos,
  formatRelativeDateId,
  sanitizeHttpUrl,
} from './githubHelpers';

test('sanitizeHttpUrl accepts valid https/http URLs and rejects javascript/empty schemes', () => {
  assert.equal(
    sanitizeHttpUrl('https://zakiatha-store.vercel.app'),
    'https://zakiatha-store.vercel.app/'
  );
  assert.equal(
    sanitizeHttpUrl('rab-fatikha.vercel.app'),
    'https://rab-fatikha.vercel.app/'
  );
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl(''), null);
  assert.equal(sanitizeHttpUrl(null), null);
});

test('computeLanguageDistribution aggregates languages sorted descending and sums to 100%', () => {
  const dist = computeLanguageDistribution([
    { language: 'HTML' },
    { language: 'HTML' },
    { language: 'JavaScript' },
    { language: 'JavaScript' },
    { language: 'Rust' },
    { language: 'TypeScript' },
    { language: 'Lainnya' },
  ]);

  assert.equal(dist.length, 4);
  assert.equal(
    dist.reduce((acc, item) => acc + item.percent, 0),
    100
  );
  assert.ok(dist[0].count >= dist[1].count);
});

test('formatRelativeDateId formats days, weeks, and older months cleanly in Indonesian', () => {
  const now = new Date('2026-12-12T12:00:00Z');
  assert.equal(formatRelativeDateId('2026-12-12T08:00:00Z', now), 'Hari ini');
  assert.equal(formatRelativeDateId('2026-12-11T08:00:00Z', now), 'Kemarin');
  assert.equal(formatRelativeDateId('2026-12-07T08:00:00Z', now), '5 hari lalu');
  assert.equal(formatRelativeDateId('2024-12-30T03:53:43Z', now), 'Des 2024');
});

test('buildRepoActivityGrid reflects real recent push dates inside 18x7 matrix', () => {
  const now = new Date('2026-12-12T12:00:00Z');
  const weeks = buildRepoActivityGrid(
    [
      {
        pushedAt: '2026-12-11T12:00:00Z',
        createdAt: '2026-11-20T12:00:00Z',
        sizeKb: 1200,
      },
    ],
    18,
    now
  );

  assert.equal(weeks.length, 18);
  assert.equal(weeks[0].length, 7);
  const flat = weeks.flat();
  assert.ok(flat.some((v) => v >= 2));
  assert.ok(flat.every((v) => v >= 0 && v <= 4));
});

test('filterGitHubRepos filters by language and live demo presence', () => {
  const sample = [
    {
      id: 1,
      name: 'zakiatha-store',
      fullName: 'zakiatha/zakiatha-store',
      description: 'Store',
      language: 'Rust',
      languageColor: '#DEA584',
      stars: 0,
      forks: 0,
      isFork: false,
      htmlUrl: 'https://github.com/zakiatha/zakiatha-store',
      homepage: 'https://zakiatha-store.vercel.app',
      pushedAt: '2026-12-07T03:30:50Z',
      createdAt: '2026-12-01T00:00:00Z',
      updatedLabel: '5 hari lalu',
      sizeKb: 2625,
      topics: [],
    },
    {
      id: 2,
      name: 'MONETA',
      fullName: 'zakiatha/MONETA',
      description: 'AI monitoring',
      language: 'TypeScript',
      languageColor: '#3178C6',
      stars: 0,
      forks: 0,
      isFork: true,
      htmlUrl: 'https://github.com/zakiatha/MONETA',
      homepage: null,
      pushedAt: '2026-12-03T14:54:57Z',
      createdAt: '2026-12-01T00:00:00Z',
      updatedLabel: '1 minggu lalu',
      sizeKb: 99,
      topics: [],
    },
  ];

  assert.equal(filterGitHubRepos(sample, 'Semua', false).length, 2);
  assert.equal(filterGitHubRepos(sample, 'Semua', true).length, 1);
  assert.equal(filterGitHubRepos(sample, 'TypeScript', false).length, 1);
  assert.equal(filterGitHubRepos(sample, 'TypeScript', true).length, 0);
});
