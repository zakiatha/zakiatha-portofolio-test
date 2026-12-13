import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import type {
  GitHubLiveProfilePayload,
  GitHubRepoSummary,
} from './src/utils/githubHelpers.ts';
import {
  buildRepoActivityGrid,
  computeLanguageDistribution,
  formatRelativeDateId,
  getLanguageColor,
  sanitizeHttpUrl,
} from './src/utils/githubHelpers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SERVICE_TRACK_LABELS: Record<string, string> = {
  fullstack_product: 'Pengembangan Produk Full-Stack',
  backend_architecture: 'Arsitektur Backend & Sistem Terdistribusi',
  frontend_3d_ui: 'Antarmuka Web Interaktif & 3D',
  audit_consultation: 'Audit Performa & Konsultasi Teknis',
  other: 'Kolaborasi Khusus / Lainnya',
};

const COMPLEXITY_CRITERIA = [
  'Basic: static landing page, portfolio tweaks, or minor UI styling updates.',
  'Moderate: standard full-stack web app or MVP with a database and 1-2 API integrations.',
  'Complex: production multi-service app, real-time synchronization, or interactive 3D/WebGL experience.',
  'Mission-critical: high-throughput distributed architecture, financial ledger, or large-scale legacy migration.',
];

const COMPLEXITY_LABELS_ID = [
  'Dasar — Halaman profil, landing page, atau perubahan tampilan ringan',
  'Menengah — Aplikasi web standar / MVP dengan 1–2 integrasi API',
  'Kompleks — Sistem produksi multi-layanan, real-time, atau 3D interaktif',
  'Kritis — Arsitektur terdistribusi bertrafik tinggi, finansial, atau migrasi besar',
];

const URGENCY_CRITERIA = [
  'Exploratory: early brainstorming with no concrete deadline.',
  'Flexible: planned for next quarter or comfortable timeline.',
  'High priority: clear launch milestone or business target within weeks.',
  'Urgent: active production bottleneck, outage, or imminent launch deadline.',
];

const URGENCY_LABELS_ID = [
  'Eksplorasi — Masih tahap ide awal tanpa tenggat waktu khusus',
  'Fleksibel — Rencana pengerjaan kuartal depan atau jadwal santai',
  'Prioritas Tinggi — Ada target rilis jelas dalam beberapa minggu ke depan',
  'Mendesak — Masalah produksi aktif atau tenggat peluncuran segera',
];

function createDecisionsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function pickTopIndex(
  probabilities: Record<string, number>,
  fallbackScore: number,
  maxIndex: number
): number {
  const entries = Object.entries(probabilities);
  if (entries.length > 0) {
    entries.sort(([, a], [, b]) => b - a);
    const parsed = Number(entries[0][0]);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= maxIndex) {
      return parsed;
    }
  }
  return Math.max(0, Math.min(maxIndex, Math.round(fallbackScore)));
}

const GITHUB_USERNAME = 'zakiatha';
const GITHUB_CACHE_TTL_MS = 10 * 60 * 1000;
const GITHUB_REFRESH_COOLDOWN_MS = 15 * 1000;

let githubCache: { data: GitHubLiveProfilePayload; cachedAt: number } | null = null;

const FRIENDLY_REPO_DESCRIPTIONS: Record<string, string> = {
  'zakiatha-store':
    'Website etalase toko digital dengan kombinasi Rust, Docker, dan tampilan web modern yang live di Vercel.',
  kuchu_puchu:
    'Halaman web interaktif kreatif dengan galeri gambar & pemutar musik yang langsung bisa dibuka di browser.',
  MONETA:
    'Monitoring Network Anomalies — sistem pemantauan jaringan dengan deteksi anomali berbasis kecerdasan buatan (AI).',
  'RAB-FATIKHA':
    'Aplikasi web Rencana Anggaran Biaya (RAB) lengkap dengan database Supabase & audit keamanan.',
  'absensi-faiz':
    'Sistem absensi digital berbasis web yang tersimpan langsung ke database Supabase dan live di Vercel.',
  'trading-web':
    'Aplikasi dashboard & simulasi trading berbasis web yang ringan dan responsif di browser.',
  'RAB-KKN':
    'Sistem pencatatan Rencana Anggaran Biaya & generator laporan otomatis untuk kegiatan KKN UIN 120 Bendo.',
  'jadwal-kegitn-kkn':
    'Aplikasi web jadwal kegiatan harian tim KKN yang mudah diakses dari ponsel anggota.',
  'jadwal-masak-kkn':
    'Web penjadwalan piket masak harian untuk KKN UIN 120 Bendo, Yogyakarta.',
  'ARB-KKN':
    'Arsip dan dokumentasi laporan kegiatan KKN berbasis web ringan.',
  'test-1':
    'Eksperimen dan pengujian mesin reservasi (reserve engine).',
  pomodor:
    'Aplikasi timer fokus teknik Pomodoro ringan berbasis JavaScript untuk menemani sesi belajar & ngoding.',
  'tugas-KBP-':
    'Proyek eksplorasi web HTML untuk tugas kuliah pemrograman web.',
};

async function fetchLiveGitHubProfile(): Promise<GitHubLiveProfilePayload> {
  const headers: Record<string, string> = {
    'User-Agent': 'zakiatha-portfolio-app',
    Accept: 'application/vnd.github+json',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }),
    fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=100`,
      { headers, signal: AbortSignal.timeout(8000) }
    ),
  ]);

  if (!userRes.ok || !reposRes.ok) {
    throw new Error(`GitHub API HTTP ${userRes.status}/${reposRes.status}`);
  }

  const rawUser = (await userRes.json()) as Record<string, unknown>;
  const rawRepos = (await reposRes.json()) as Record<string, unknown>[];
  const now = new Date();

  const repos: GitHubRepoSummary[] = (Array.isArray(rawRepos) ? rawRepos : [])
    .map((repo) => {
      const name = String(repo.name ?? '');
      const language =
        typeof repo.language === 'string' && repo.language.trim()
          ? repo.language.trim()
          : 'Lainnya';
      const rawDesc =
        typeof repo.description === 'string' ? repo.description.trim() : '';
      const friendlyDesc =
        FRIENDLY_REPO_DESCRIPTIONS[name] ??
        (rawDesc.length >= 12
          ? rawDesc
          : `Repositori publik ${name} milik Zakiatha di GitHub.`);
      const pushedAt = String(repo.pushed_at ?? repo.updated_at ?? now.toISOString());
      const createdAt = String(repo.created_at ?? pushedAt);

      return {
        id: Number(repo.id ?? 0),
        name,
        fullName: String(repo.full_name ?? `${GITHUB_USERNAME}/${name}`),
        description: friendlyDesc,
        language,
        languageColor: getLanguageColor(language),
        stars: Number(repo.stargazers_count ?? 0),
        forks: Number(repo.forks_count ?? 0),
        isFork: Boolean(repo.fork),
        htmlUrl:
          sanitizeHttpUrl(String(repo.html_url ?? '')) ??
          `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(name)}`,
        homepage: sanitizeHttpUrl(
          typeof repo.homepage === 'string' ? repo.homepage : null
        ),
        pushedAt,
        createdAt,
        updatedLabel: formatRelativeDateId(pushedAt, now),
        sizeKb: Number(repo.size ?? 0),
        topics: Array.isArray(repo.topics)
          ? repo.topics.filter((t): t is string => typeof t === 'string')
          : [],
      };
    })
    .sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());

  const liveDemoCount = repos.filter((r) => Boolean(r.homepage)).length;
  const totalStars = repos.reduce((acc, r) => acc + r.stars, 0);
  const totalForks = repos.reduce((acc, r) => acc + r.forks, 0);

  const rawBio = typeof rawUser.bio === 'string' ? rawUser.bio.trim() : '';
  const bio =
    rawBio && rawBio.toLowerCase() !== 'idk'
      ? rawBio
      : 'Programmer & Web Builder dari Yogyakarta. Membangun aplikasi web nyata, sistem monitoring AI, aplikasi UMKM/RAB, hingga eksperimen 3D interaktif.';

  return {
    source: 'live',
    fetchedAt: now.toISOString(),
    user: {
      login: String(rawUser.login ?? GITHUB_USERNAME),
      name:
        typeof rawUser.name === 'string' && rawUser.name.trim()
          ? `Zakiatha (${rawUser.name.trim()})`
          : 'Zakiatha',
      avatarUrl:
        sanitizeHttpUrl(String(rawUser.avatar_url ?? '')) ??
        'https://avatars.githubusercontent.com/u/190680732?v=4',
      bio,
      location:
        typeof rawUser.location === 'string' && rawUser.location.trim()
          ? rawUser.location.trim()
          : 'Yogyakarta, Indonesia',
      htmlUrl:
        sanitizeHttpUrl(String(rawUser.html_url ?? '')) ??
        `https://github.com/${GITHUB_USERNAME}`,
      publicRepos: Number(rawUser.public_repos ?? repos.length),
      followers: Number(rawUser.followers ?? 0),
      following: Number(rawUser.following ?? 0),
      createdAt: String(rawUser.created_at ?? '2024-12-05T03:06:53Z'),
      liveDemoCount,
      totalStars,
      totalForks,
    },
    languageStats: computeLanguageDistribution(repos),
    activityWeeks: buildRepoActivityGrid(repos, 18, now),
    repos,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/github/profile', async (req, res) => {
    const forceRefresh = req.query.refresh === '1';
    const nowMs = Date.now();

    if (githubCache) {
      const age = nowMs - githubCache.cachedAt;
      if (!forceRefresh && age < GITHUB_CACHE_TTL_MS) {
        res.json(githubCache.data);
        return;
      }
      if (forceRefresh && age < GITHUB_REFRESH_COOLDOWN_MS) {
        res.json(githubCache.data);
        return;
      }
    }

    try {
      const liveData = await fetchLiveGitHubProfile();
      githubCache = { data: liveData, cachedAt: nowMs };
      res.json(liveData);
    } catch (err) {
      console.error('[github/profile] Fetch error:', err instanceof Error ? err.message : err);
      if (githubCache) {
        res.json(githubCache.data);
        return;
      }
      res.status(502).json({
        error: 'Belum dapat terhubung ke GitHub API saat ini. Menampilkan data arsip terbaru.',
      });
    }
  });

  app.post('/api/evaluate-inquiry', async (req, res) => {
    const body = (req.body ?? {}) as {
      name?: unknown;
      inquiryType?: unknown;
      budget?: unknown;
      message?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const inquiryType =
      typeof body.inquiryType === 'string' ? body.inquiryType.trim().slice(0, 120) : 'Umum';
    const budget =
      typeof body.budget === 'string' ? body.budget.trim().slice(0, 120) : 'Belum ditentukan';
    const name =
      typeof body.name === 'string' ? body.name.trim().slice(0, 120) : 'Calon Klien';

    if (message.length < 15) {
      res.status(400).json({
        error:
          'Tulis minimal 15 karakter detail proyek agar brief dapat dinilai secara terkalibrasi.',
      });
      return;
    }

    if (message.length > 3000) {
      res.status(400).json({
        error: 'Detail proyek maksimal 3.000 karakter.',
      });
      return;
    }

    const decisionsAi = createDecisionsClient();
    if (!decisionsAi) {
      res.status(503).json({
        error:
          'Layanan penilaian Gemini belum aktif karena GEMINI_API_KEY belum dikonfigurasi di server.',
      });
      return;
    }

    const structuredBrief = {
      client_name: name,
      selected_inquiry_type: inquiryType,
      estimated_budget: budget,
      project_brief: message,
    };

    try {
      const result = await decisionsAi.decisions.create({
        model: 'gemini-decision-1',
        input: [
          {
            type: 'text',
            text:
              'Evaluate the following prospective software engineering client project inquiry JSON:\n' +
              JSON.stringify(structuredBrief),
          },
        ],
        questions: {
          is_actionable_brief: {
            type: 'noul',
            instructions:
              'Does `project_brief` contain enough concrete technical context (such as product goal, stack, problem, or deliverables) to start scoping a proposal immediately?',
            criteria: {
              true_description:
                'Specifies clear product goals, technical challenges, desired architecture, or concrete deliverables.',
              false_description:
                'Vague greeting, spam, or lacks actionable project scope details.',
            },
          },
          recommended_track: {
            type: 'choice',
            instructions:
              'Which engineering service track best fits `project_brief` and `selected_inquiry_type`?',
            criteria: {
              fullstack_product:
                'End-to-end web application, SaaS platform, or MVP combining frontend and backend.',
              backend_architecture:
                'Distributed systems, high-throughput APIs, databases, payment ledgers, or microservices.',
              frontend_3d_ui:
                'Interactive 3D/WebGL experiences, design systems, rich animations, or frontend UI craft.',
              audit_consultation:
                'Performance optimization, code/architecture review, technical mentoring, or advisory.',
              other: 'Requests outside these four engineering tracks or non-technical inquiries.',
            },
          },
          technical_complexity: {
            type: 'score',
            instructions:
              'How technically complex is the requested engineering work described in `project_brief`?',
            criteria: COMPLEXITY_CRITERIA,
          },
          urgency_priority: {
            type: 'score',
            instructions:
              'How urgent is the timeline or delivery priority expressed in `project_brief`?',
            criteria: URGENCY_CRITERIA,
          },
        },
      });

      const answers = result.answers;
      if (!answers) {
        res.status(400).json({
          error:
            'Permintaan tidak dapat dievaluasi oleh kebijakan keamanan konten. Silakan periksa kembali isi pesan Anda.',
          promptFeedback: result.prompt_feedback ?? null,
        });
        return;
      }

      const actionableAns = answers.is_actionable_brief;
      const trackAns = answers.recommended_track;
      const complexityAns = answers.technical_complexity;
      const urgencyAns = answers.urgency_priority;

      if (
        actionableAns?.type !== 'noul' ||
        trackAns?.type !== 'choice' ||
        complexityAns?.type !== 'score' ||
        urgencyAns?.type !== 'score'
      ) {
        res.status(502).json({
          error: 'Respons penilaian dari layanan keputusan tidak lengkap.',
        });
        return;
      }

      const trackIds = [
        'fullstack_product',
        'backend_architecture',
        'frontend_3d_ui',
        'audit_consultation',
        'other',
      ] as const;

      const sortedProbabilities = trackIds
        .map((id) => ({
          id,
          label: SERVICE_TRACK_LABELS[id],
          probability: Number.isFinite(trackAns.probabilities[id])
            ? trackAns.probabilities[id]
            : 0,
        }))
        .sort((a, b) => b.probability - a.probability);

      const chosenTrackId =
        trackAns.choice in SERVICE_TRACK_LABELS ? trackAns.choice : 'other';

      const complexityMax = COMPLEXITY_CRITERIA.length - 1;
      const complexityIdx = pickTopIndex(
        complexityAns.probabilities,
        complexityAns.score,
        complexityMax
      );

      const urgencyMax = URGENCY_CRITERIA.length - 1;
      const urgencyIdx = pickTopIndex(
        urgencyAns.probabilities,
        urgencyAns.score,
        urgencyMax
      );

      res.json({
        actionable: {
          probability: actionableAns.noul,
          confidence: actionableAns.confidence,
          isReady: actionableAns.noul >= 0.65,
        },
        recommendedTrack: {
          id: chosenTrackId,
          label: SERVICE_TRACK_LABELS[chosenTrackId],
          confidence: trackAns.confidence,
          needsManualReview: trackAns.confidence < 0.6,
          probabilities: sortedProbabilities,
        },
        complexity: {
          score: complexityAns.score,
          maxScore: complexityMax,
          normalized: Math.max(0, Math.min(1, complexityAns.score / complexityMax)),
          confidence: complexityAns.confidence,
          topLabel: COMPLEXITY_LABELS_ID[complexityIdx] ?? COMPLEXITY_LABELS_ID[1],
        },
        urgency: {
          score: urgencyAns.score,
          maxScore: urgencyMax,
          normalized: Math.max(0, Math.min(1, urgencyAns.score / urgencyMax)),
          confidence: urgencyAns.confidence,
          topLabel: URGENCY_LABELS_ID[urgencyIdx] ?? URGENCY_LABELS_ID[1],
        },
        evaluatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400 && errorObj.status < 600
          ? errorObj.status
          : 500;
      const detail =
        typeof errorObj?.message === 'string' && errorObj.message.length > 0
          ? errorObj.message
          : 'Terjadi kesalahan saat menghubungi layanan evaluasi Gemini.';
      console.error('[evaluate-inquiry] Decisions API error:', detail);
      res.status(status).json({
        error:
          status === 400
            ? 'Isi brief tidak dapat diproses oleh sistem evaluasi. Mohon ubah redaksi pesan Anda.'
            : 'Gagal mengevaluasi brief saat ini. Silakan coba beberapa saat lagi.',
      });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const hasDistBuild = fs.existsSync(path.join(distDir, 'index.html'));
  const isDevMode = process.env.NODE_ENV === 'development' || !hasDistBuild;

  if (isDevMode) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
