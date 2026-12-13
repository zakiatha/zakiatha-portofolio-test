export type ServiceTrackId =
  | 'fullstack_product'
  | 'backend_architecture'
  | 'frontend_3d_ui'
  | 'audit_consultation'
  | 'other';

export interface BriefEvaluationRequest {
  name?: string;
  inquiryType: string;
  budget: string;
  message: string;
}

export interface CalibratedTrackProbability {
  id: ServiceTrackId;
  label: string;
  probability: number;
}

export interface BriefEvaluationResult {
  actionable: {
    probability: number;
    confidence: number;
    isReady: boolean;
  };
  recommendedTrack: {
    id: ServiceTrackId;
    label: string;
    confidence: number;
    needsManualReview: boolean;
    probabilities: CalibratedTrackProbability[];
  };
  complexity: {
    score: number;
    maxScore: number;
    normalized: number;
    confidence: number;
    topLabel: string;
  };
  urgency: {
    score: number;
    maxScore: number;
    normalized: number;
    confidence: number;
    topLabel: string;
  };
  evaluatedAt: string;
}

export const SERVICE_TRACK_LABELS: Record<ServiceTrackId, string> = {
  fullstack_product: 'Pengembangan Produk Full-Stack',
  backend_architecture: 'Arsitektur Backend & Sistem Terdistribusi',
  frontend_3d_ui: 'Antarmuka Web Interaktif & 3D',
  audit_consultation: 'Audit Performa & Konsultasi Teknis',
  other: 'Kolaborasi Khusus / Lainnya',
};

export const COMPLEXITY_RUBRIC_LABELS = [
  'Dasar — Halaman profil, landing page, atau perubahan tampilan ringan',
  'Menengah — Aplikasi web standar / MVP dengan 1–2 integrasi API',
  'Kompleks — Sistem produksi multi-layanan, real-time, atau 3D interaktif',
  'Kritis — Arsitektur terdistribusi bertrafik tinggi, finansial, atau migrasi besar',
] as const;

export const URGENCY_RUBRIC_LABELS = [
  'Eksplorasi — Masih tahap ide awal tanpa tenggat waktu khusus',
  'Fleksibel — Rencana pengerjaan kuartal depan atau jadwal santai',
  'Prioritas Tinggi — Ada target rilis jelas dalam beberapa minggu ke depan',
  'Mendesak — Masalah produksi aktif atau tenggat peluncuran segera',
] as const;

export function validateEvaluationPayload(
  payload: Partial<BriefEvaluationRequest>
): string | null {
  const trimmed = (payload.message ?? '').trim();
  if (trimmed.length < 15) {
    return 'Tulis minimal 15 karakter detail proyek agar sistem dapat menilai dan mengklasifikasikan brief Anda.';
  }
  if (trimmed.length > 3000) {
    return 'Detail proyek maksimal 3.000 karakter.';
  }
  return null;
}

export function formatPercent(probability: number): string {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(probability) ? probability : 0));
  return `${Math.round(clamped * 100)}%`;
}

export function normalizeRubricScore(score: number, levelsCount: number): number {
  if (levelsCount <= 1 || !Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(1, score / (levelsCount - 1)));
}

export function sortTrackProbabilities(
  probabilities: Record<string, number>
): CalibratedTrackProbability[] {
  const knownIds: ServiceTrackId[] = [
    'fullstack_product',
    'backend_architecture',
    'frontend_3d_ui',
    'audit_consultation',
    'other',
  ];

  return knownIds
    .map((id) => ({
      id,
      label: SERVICE_TRACK_LABELS[id],
      probability: Number.isFinite(probabilities[id]) ? probabilities[id] : 0,
    }))
    .sort((a, b) => b.probability - a.probability);
}

export function pickTopRubricIndex(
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

export const SAMPLE_BRIEFS: {
  id: string;
  label: string;
  inquiryType: string;
  budget: string;
  message: string;
}[] = [
  {
    id: 'umkm-pos',
    label: 'Aplikasi Kasir & Web UMKM',
    inquiryType: 'Pengembangan Aplikasi Web & Produk Digital',
    budget: 'Skala Bisnis / Startup (Rp 10 jt – Rp 35 jt)',
    message:
      'Halo Zakiatha, saya punya 3 cabang kedai kopi di Yogyakarta dan butuh aplikasi kasir web yang simpel untuk pegawai, bisa rekap penjualan harian otomatis ke HP, serta tetap jalan kalau internet sempat putus. Target bisa mulai dicoba bulan depan.',
  },
  {
    id: 'interactive-3d',
    label: 'Web Katalog 3D Interaktif',
    inquiryType: 'Pengembangan Aplikasi Web & Produk Digital',
    budget: 'Skala Lengkap / Custom (> Rp 35 jt)',
    message:
      'Halo Zakiatha! Tim kreatif kami ingin membangun website showroom 3D interaktif menggunakan React dan Three.js agar pelanggan bisa memutar produk furnitur kami dan ganti warna langsung di browser HP dengan ringan.',
  },
];
