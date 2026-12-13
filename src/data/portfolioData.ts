import {
  GitHubLiveProfilePayload,
  GitHubRepoSummary,
  buildRepoActivityGrid,
  computeLanguageDistribution,
  getLanguageColor,
} from '../utils/githubHelpers';

export type PageId = 'home' | 'projects' | 'about' | 'contact';

export type ProjectCategory =
  | 'Semua'
  | 'Aplikasi Web'
  | 'AI & Monitoring'
  | 'Interaktif & Web'
  | 'Komunitas & KKN';

export type ProjectSortKey = 'newest' | 'impact' | 'title';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'Semua'>;
  year: number;
  impactScore: number;
  featured: boolean;
  client: string;
  role: string;
  duration: string;
  forWho: string;
  summary: string;
  highlights: string[];
  problem: string;
  solution: string;
  architecture: string[];
  stack: string[];
  metrics: ProjectMetric[];
  imageUrl?: string;
  imageAlt: string;
  visualVariant?: 'telemetry-grid' | 'cli-compiler';
  liveUrl: string;
  hasLiveDemo: boolean;
  repoUrl: string;
  repoName: string;
  language: string;
  languageColor: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface NonTechExperienceItem {
  id: string;
  period: string;
  role: string;
  place: string;
  location: string;
  category: string;
  story: string;
  lessonLearned: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  quote: string;
}

export interface ContactTopicOption {
  id: string;
  title: string;
  shortDesc: string;
  inquiryType: string;
  placeholder: string;
  showBudget: boolean;
}

export const HERO_PORTRAIT = {
  src: '/src/assets/images/hero_developer_portrait_1797082852906.jpg',
  alt: 'Potret Zakiatha di ruang kerja kreatif di Yogyakarta',
};

const SNAPSHOT_REPOS: GitHubRepoSummary[] = [
  {
    id: 1,
    name: 'kuchu_puchu',
    fullName: 'zakiatha/kuchu_puchu',
    description:
      'Halaman web interaktif kreatif dengan galeri gambar & pemutar musik yang langsung bisa dibuka di browser.',
    language: 'HTML',
    languageColor: getLanguageColor('HTML'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/kuchu_puchu',
    homepage: 'https://kuchupuchu-orcin.vercel.app',
    pushedAt: '2026-12-11T12:46:07Z',
    createdAt: '2026-12-10T08:00:00Z',
    updatedLabel: 'Kemarin',
    sizeKb: 26714,
    topics: ['html', 'interactive', 'vercel'],
  },
  {
    id: 2,
    name: 'zakiatha-store',
    fullName: 'zakiatha/zakiatha-store',
    description:
      'Website etalase toko digital dengan kombinasi Rust, Docker, dan tampilan web modern yang live di Vercel.',
    language: 'Rust',
    languageColor: getLanguageColor('Rust'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/zakiatha-store',
    homepage: 'https://zakiatha-store.vercel.app',
    pushedAt: '2026-12-07T03:30:50Z',
    createdAt: '2026-12-01T09:00:00Z',
    updatedLabel: '5 hari lalu',
    sizeKb: 2625,
    topics: ['rust', 'store', 'docker', 'vercel'],
  },
  {
    id: 3,
    name: 'MONETA',
    fullName: 'zakiatha/MONETA',
    description:
      'Monitoring Network Anomalies: Sistem monitoring jaringan dengan deteksi anomali berbasis kecerdasan buatan (AI).',
    language: 'TypeScript',
    languageColor: getLanguageColor('TypeScript'),
    stars: 0,
    forks: 0,
    isFork: true,
    htmlUrl: 'https://github.com/zakiatha/MONETA',
    homepage: null,
    pushedAt: '2026-12-03T14:54:57Z',
    createdAt: '2026-11-28T10:00:00Z',
    updatedLabel: '1 minggu lalu',
    sizeKb: 99,
    topics: ['typescript', 'python', 'ai-monitoring', 'docker'],
  },
  {
    id: 4,
    name: 'RAB-FATIKHA',
    fullName: 'zakiatha/RAB-FATIKHA',
    description:
      'Aplikasi web Rencana Anggaran Biaya (RAB) lengkap dengan database Supabase, migrasi kategori & audit keamanan.',
    language: 'JavaScript',
    languageColor: getLanguageColor('JavaScript'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/RAB-FATIKHA',
    homepage: 'https://rab-fatikha.vercel.app',
    pushedAt: '2026-10-15T13:33:00Z',
    createdAt: '2026-10-10T09:00:00Z',
    updatedLabel: 'Okt 2026',
    sizeKb: 66,
    topics: ['javascript', 'supabase', 'rab', 'vercel'],
  },
  {
    id: 5,
    name: 'absensi-faiz',
    fullName: 'zakiatha/absensi-faiz',
    description:
      'Sistem absensi digital berbasis web yang terhubung langsung ke database Supabase PostgreSQL dan live di Vercel.',
    language: 'JavaScript',
    languageColor: getLanguageColor('JavaScript'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/absensi-faiz',
    homepage: 'https://absensi-faiz.vercel.app',
    pushedAt: '2026-09-26T14:19:57Z',
    createdAt: '2026-09-20T09:00:00Z',
    updatedLabel: 'Sep 2026',
    sizeKb: 144,
    topics: ['javascript', 'supabase', 'absensi'],
  },
  {
    id: 6,
    name: 'trading-web',
    fullName: 'zakiatha/trading-web',
    description:
      'Aplikasi dashboard & simulasi trading berbasis web yang ringan, cepat, dan responsif di browser.',
    language: 'JavaScript',
    languageColor: getLanguageColor('JavaScript'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/trading-web',
    homepage: 'https://trading-web-drab.vercel.app',
    pushedAt: '2026-09-03T05:36:06Z',
    createdAt: '2026-08-29T09:00:00Z',
    updatedLabel: 'Sep 2026',
    sizeKb: 297,
    topics: ['javascript', 'trading', 'dashboard'],
  },
  {
    id: 7,
    name: 'RAB-KKN',
    fullName: 'zakiatha/RAB-KKN',
    description:
      'Sistem pencatatan Rencana Anggaran Biaya & generator laporan otomatis untuk kegiatan KKN UIN 120 Bendo.',
    language: 'HTML',
    languageColor: getLanguageColor('HTML'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/RAB-KKN',
    homepage: 'https://rab-kkn.vercel.app',
    pushedAt: '2026-08-08T14:37:18Z',
    createdAt: '2026-08-01T09:00:00Z',
    updatedLabel: 'Agu 2026',
    sizeKb: 10701,
    topics: ['html', 'python', 'sqlite', 'kkn'],
  },
  {
    id: 8,
    name: 'jadwal-kegitn-kkn',
    fullName: 'zakiatha/jadwal-kegitn-kkn',
    description:
      'Aplikasi web jadwal kegiatan harian tim KKN yang mudah diakses dari ponsel anggota.',
    language: 'HTML',
    languageColor: getLanguageColor('HTML'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/jadwal-kegitn-kkn',
    homepage: 'https://jadwal-kegitn-kkn.vercel.app',
    pushedAt: '2026-07-20T22:59:36Z',
    createdAt: '2026-07-18T09:00:00Z',
    updatedLabel: 'Jul 2026',
    sizeKb: 13,
    topics: ['html', 'jadwal', 'kkn'],
  },
  {
    id: 9,
    name: 'jadwal-masak-kkn',
    fullName: 'zakiatha/jadwal-masak-kkn',
    description:
      'Web penjadwalan piket masak harian untuk KKN UIN 120 Bendo, Yogyakarta.',
    language: 'HTML',
    languageColor: getLanguageColor('HTML'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/jadwal-masak-kkn',
    homepage: 'https://jadwal-masak-kkn.vercel.app',
    pushedAt: '2026-07-10T08:03:46Z',
    createdAt: '2026-07-08T09:00:00Z',
    updatedLabel: 'Jul 2026',
    sizeKb: 29,
    topics: ['html', 'kkn', 'uin-120-bendo'],
  },
  {
    id: 10,
    name: 'ARB-KKN',
    fullName: 'zakiatha/ARB-KKN',
    description:
      'Arsip dan dokumentasi laporan kegiatan KKN berbasis web ringan yang live di Vercel.',
    language: 'HTML',
    languageColor: getLanguageColor('HTML'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/ARB-KKN',
    homepage: 'https://arb-kkn.vercel.app',
    pushedAt: '2026-07-04T06:47:59Z',
    createdAt: '2026-07-02T09:00:00Z',
    updatedLabel: 'Jul 2026',
    sizeKb: 13,
    topics: ['html', 'arsip', 'kkn'],
  },
  {
    id: 11,
    name: 'test-1',
    fullName: 'zakiatha/test-1',
    description: 'Eksperimen dan pengujian mesin reservasi (reserve engine).',
    language: 'Lainnya',
    languageColor: getLanguageColor(null),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/test-1',
    homepage: null,
    pushedAt: '2026-05-07T09:43:53Z',
    createdAt: '2026-05-07T09:00:00Z',
    updatedLabel: 'Mei 2026',
    sizeKb: 26,
    topics: [],
  },
  {
    id: 12,
    name: 'pomodor',
    fullName: 'zakiatha/pomodor',
    description:
      'Aplikasi timer fokus teknik Pomodoro ringan berbasis JavaScript untuk menemani sesi belajar & ngoding.',
    language: 'JavaScript',
    languageColor: getLanguageColor('JavaScript'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/pomodor',
    homepage: null,
    pushedAt: '2024-12-30T03:53:43Z',
    createdAt: '2024-12-30T03:52:01Z',
    updatedLabel: 'Des 2024',
    sizeKb: 4,
    topics: ['javascript', 'pomodoro'],
  },
  {
    id: 13,
    name: 'tugas-KBP-',
    fullName: 'zakiatha/tugas-KBP-',
    description: 'Proyek eksplorasi web HTML untuk tugas kuliah pemrograman web.',
    language: 'HTML',
    languageColor: getLanguageColor('HTML'),
    stars: 0,
    forks: 0,
    isFork: false,
    htmlUrl: 'https://github.com/zakiatha/tugas-KBP-',
    homepage: null,
    pushedAt: '2024-12-05T03:12:55Z',
    createdAt: '2024-12-05T03:08:17Z',
    updatedLabel: 'Des 2024',
    sizeKb: 3,
    topics: ['html'],
  },
];

export const GITHUB_FALLBACK_PROFILE: GitHubLiveProfilePayload = {
  source: 'snapshot',
  fetchedAt: '2026-12-12T07:53:00.000Z',
  user: {
    login: 'zakiatha',
    name: 'Zakiatha (ZAM)',
    avatarUrl: 'https://avatars.githubusercontent.com/u/190680732?v=4',
    bio: 'Programmer & Web Builder dari Yogyakarta. Membangun aplikasi web nyata, sistem monitoring AI, aplikasi UMKM/RAB, hingga eksperimen 3D interaktif.',
    location: 'Yogyakarta, Indonesia',
    htmlUrl: 'https://github.com/zakiatha',
    publicRepos: SNAPSHOT_REPOS.length,
    followers: 0,
    following: 0,
    createdAt: '2024-12-05T03:06:53Z',
    liveDemoCount: SNAPSHOT_REPOS.filter((r) => Boolean(r.homepage)).length,
    totalStars: 0,
    totalForks: 0,
  },
  languageStats: computeLanguageDistribution(SNAPSHOT_REPOS),
  activityWeeks: buildRepoActivityGrid(
    SNAPSHOT_REPOS,
    18,
    new Date('2026-12-12T12:00:00Z')
  ),
  repos: SNAPSHOT_REPOS,
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Semua',
  'Aplikasi Web',
  'AI & Monitoring',
  'Interaktif & Web',
  'Komunitas & KKN',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'zakiatha-store',
    title: 'Zakiatha Store',
    subtitle: 'Website etalase toko digital dengan kombinasi Rust, Docker, dan web modern',
    category: 'Aplikasi Web',
    year: 2026,
    impactScore: 98,
    featured: true,
    client: 'Proyek Publik GitHub (@zakiatha)',
    role: 'Creator & Full-Stack Developer',
    duration: 'Aktif dikembangkan',
    forWho: 'Pengunjung yang ingin melihat contoh web toko modern dengan fondasi Rust & deploy Vercel',
    summary:
      'Proyek etalase toko online pribadi yang memadukan fondasi Rust, konfigurasi Docker, dan tampilan frontend web responsif yang sudah langsung bisa dibuka secara live di Vercel.',
    highlights: [
      'Tampilan katalog toko web yang rapi, cepat dibuka di HP maupun laptop.',
      'Struktur proyek memadukan komponen Rust, HTML, CSS, dan JavaScript.',
      'Dilengkapi konfigurasi Dockerfile & vercel.json untuk deployment praktis.',
      'Sudah live dan dapat langsung dicoba di zakiatha-store.vercel.app.',
    ],
    problem:
      'Ingin membangun proyek web toko yang bukan cuma sekadar tampilan statis, tapi juga terstruktur rapi dengan eksperimen backend Rust dan alur deploy modern.',
    solution:
      'Menggabungkan kode frontend ringan dengan layanan berbasis Rust dan kontainer Docker, lalu menayangkan antarmukanya secara langsung melalui Vercel.',
    architecture: [
      'Arsitektur repositori bersih dengan konfigurasi deployment vercel.json dan Dockerfile.',
      'Frontend HTML/CSS/JavaScript responsif untuk pengalaman katalog yang langsung terbuka.',
      'Eksperimen komponen backend Rust untuk performa pemrosesan yang tinggi.',
    ],
    stack: ['Rust', 'JavaScript', 'HTML & CSS', 'Docker', 'Vercel'],
    metrics: [
      { value: 'Live Web', label: 'Tayang di Vercel' },
      { value: 'Rust + Web', label: 'Kombinasi teknologi' },
      { value: 'Dockerized', label: 'Siap containerisasi' },
    ],
    imageUrl: '/src/assets/images/project_fintech_ledger_1797082855399.jpg',
    imageAlt: 'Preview tampilan proyek Zakiatha Store dari repositori GitHub zakiatha/zakiatha-store',
    liveUrl: 'https://zakiatha-store.vercel.app',
    hasLiveDemo: true,
    repoUrl: 'https://github.com/zakiatha/zakiatha-store',
    repoName: 'zakiatha/zakiatha-store',
    language: 'Rust',
    languageColor: getLanguageColor('Rust'),
  },
  {
    id: 'moneta',
    title: 'MONETA',
    subtitle: 'Sistem monitoring jaringan & deteksi anomali berbasis kecerdasan buatan (AI)',
    category: 'AI & Monitoring',
    year: 2026,
    impactScore: 96,
    featured: true,
    client: 'Proyek Sistem & AI (@zakiatha/MONETA)',
    role: 'Full-Stack & Systems Contributor',
    duration: 'Multi-service Docker',
    forWho: 'Tim IT, pengelola server, dan mahasiswa yang tertarik pada monitoring jaringan + AI',
    summary:
      'MONETA (Monitoring Network Anomalies) menggabungkan dashboard web TypeScript, backend API, blackbox exporter, dan layanan AI Python dalam satu susunan Docker Compose.',
    highlights: [
      'Memantau status dan kesehatan jaringan secara terus-menerus memakai Blackbox Exporter.',
      'Layanan AI berbasis Python khusus untuk mendeteksi pola anomali lalu lintas jaringan.',
      'Terdiri dari arsitektur terpisah: frontend TypeScript, backend, ai-service, dan monitoring.',
      'Semua layanan mudah dijalankan serentak menggunakan docker-compose.',
    ],
    problem:
      'Gangguan jaringan dan anomali server sering sulit terdeteksi lebih awal jika hanya mengandalkan pengecekan manual satu per satu.',
    solution:
      'Merancang ekosistem pemantauan modular yang menghubungkan agen pemantau jaringan dengan layanan deteksi anomali AI serta antarmuka web real-time.',
    architecture: [
      'Arsitektur multi-layanan: frontend (TypeScript), backend, ai-service (Python), dan blackbox-exporter.',
      'Orkestrasi kontainer lengkap dengan docker-compose.yml untuk mode pengembangan dan produksi.',
      'Pemisahan konfigurasi sensitif berbasis .env.example yang aman.',
    ],
    stack: ['TypeScript', 'Python', 'Docker', 'Blackbox Exporter', 'AI'],
    metrics: [
      { value: '4 Layanan', label: 'Frontend, Backend, AI, Monitor' },
      { value: 'AI Deteksi', label: 'Anomali jaringan otomatis' },
      { value: 'Compose', label: 'Orkestrasi Docker siap pakai' },
    ],
    imageUrl: '/src/assets/images/project_cloud_observability_1797082854723.jpg',
    imageAlt: 'Visualisasi sistem monitoring jaringan dan deteksi anomali AI MONETA',
    liveUrl: 'https://github.com/zakiatha/MONETA',
    hasLiveDemo: false,
    repoUrl: 'https://github.com/zakiatha/MONETA',
    repoName: 'zakiatha/MONETA',
    language: 'TypeScript',
    languageColor: getLanguageColor('TypeScript'),
  },
  {
    id: 'rab-fatikha',
    title: 'RAB Fatikha',
    subtitle: 'Aplikasi Rencana Anggaran Biaya (RAB) berbasis web & database Supabase',
    category: 'Aplikasi Web',
    year: 2026,
    impactScore: 94,
    featured: true,
    client: 'Pengelolaan Anggaran & Proyek',
    role: 'Full-Stack Web Developer',
    duration: 'Live di Vercel',
    forWho: 'Pengelola proyek, bendahara usaha, dan tim yang butuh pencatatan RAB online rapi',
    summary:
      'Aplikasi web pencatatan dan penyusunan Rencana Anggaran Biaya yang terhubung langsung ke Supabase, lengkap dengan pengelompokan kategori dan catatan audit keamanan.',
    highlights: [
      'Penyusunan item anggaran & kategori biaya tersimpan langsung di database Supabase.',
      'Skema migrasi kategori SQL terstruktur (supabase_categories_migration.sql).',
      'Dilengkapi dokumentasi pemeriksaan keamanan khusus (SECURITY_AUDIT.md).',
      'Antarmuka web bersih dan langsung bisa diakses kapan saja via rab-fatikha.vercel.app.',
    ],
    problem:
      'Menyusun dan memperbarui Rencana Anggaran Biaya di file spreadsheet terpisah sering memicu versi ganda dan susah dipantau bersama secara online.',
    solution:
      'Membangun aplikasi RAB berbasis web dengan penyimpanan cloud Supabase sehingga setiap perubahan kategori dan rincian anggaran langsung tersinkronisasi.',
    architecture: [
      'Frontend JavaScript modular (css/ & js/) yang ringan dan mudah dioperasikan.',
      'Skema database PostgreSQL di Supabase lengkap dengan file migrasi kategori.',
      'Penerapan audit keamanan terukur sebelum dipublikasikan ke Vercel.',
    ],
    stack: ['JavaScript', 'Supabase', 'PostgreSQL', 'HTML & CSS', 'Vercel'],
    metrics: [
      { value: 'Live Web', label: 'rab-fatikha.vercel.app' },
      { value: 'Supabase', label: 'Database cloud real-time' },
      { value: 'Audited', label: 'Dilengkapi Security Audit' },
    ],
    imageUrl: '/src/assets/images/project_design_system_1797082856151.jpg',
    imageAlt: 'Preview tata letak modular aplikasi Rencana Anggaran Biaya RAB Fatikha',
    liveUrl: 'https://rab-fatikha.vercel.app',
    hasLiveDemo: true,
    repoUrl: 'https://github.com/zakiatha/RAB-FATIKHA',
    repoName: 'zakiatha/RAB-FATIKHA',
    language: 'JavaScript',
    languageColor: getLanguageColor('JavaScript'),
  },
  {
    id: 'absensi-faiz',
    title: 'Absensi Faiz',
    subtitle: 'Sistem absensi digital berbasis web yang praktis dan terhubung ke Supabase',
    category: 'Aplikasi Web',
    year: 2026,
    impactScore: 92,
    featured: true,
    client: 'Solusi Absensi Tim & Kegiatan',
    role: 'Web & Database Developer',
    duration: 'Live di Vercel',
    forWho: 'Tim kerja, organisasi, atau kegiatan yang ingin mencatat kehadiran tanpa kertas',
    summary:
      'Web absensi ringan yang langsung bisa dibuka lewat browser HP maupun laptop, menyimpan data kehadiran secara terstruktur ke Supabase PostgreSQL/PLpgSQL.',
    highlights: [
      'Pencatatan kehadiran cepat langsung dari browser tanpa perlu instal aplikasi tambahan.',
      'Data kehadiran tersimpan otomatis ke database Supabase (supabase_schema.sql).',
      'Menggunakan logika database PLpgSQL agar pencatatan tetap konsisten.',
      'Siap pakai secara online di absensi-faiz.vercel.app.',
    ],
    problem:
      'Rekap daftar hadir manual di kertas atau chat grup sering memakan waktu lama saat harus dicek kembali di akhir pekan atau akhir bulan.',
    solution:
      'Menghadirkan portal absensi web sederhana yang menyimpan semua catatan kehadiran di satu database online secara langsung.',
    architecture: [
      'Antarmuka JavaScript, HTML, dan CSS yang ringan dibuka di koneksi seluler.',
      'Skema tabel & fungsi PLpgSQL pada Supabase untuk keutuhan data absensi.',
      'Hosting serverless cepat menggunakan Vercel dengan konfigurasi vercel.json.',
    ],
    stack: ['JavaScript', 'Supabase', 'PLpgSQL', 'HTML & CSS', 'Vercel'],
    metrics: [
      { value: 'Live Web', label: 'absensi-faiz.vercel.app' },
      { value: 'PLpgSQL', label: 'Skema database terstruktur' },
      { value: '1 Klik', label: 'Catat hadir langsung di HP' },
    ],
    imageUrl: '/src/assets/images/project_realtime_collab_1797082857762.jpg',
    imageAlt: 'Preview lingkungan aplikasi web absensi digital Absensi Faiz',
    liveUrl: 'https://absensi-faiz.vercel.app',
    hasLiveDemo: true,
    repoUrl: 'https://github.com/zakiatha/absensi-faiz',
    repoName: 'zakiatha/absensi-faiz',
    language: 'JavaScript',
    languageColor: getLanguageColor('JavaScript'),
  },
  {
    id: 'trading-web',
    title: 'Trading Web',
    subtitle: 'Dashboard & aplikasi simulasi trading interaktif ringan berbasis JavaScript',
    category: 'Interaktif & Web',
    year: 2026,
    impactScore: 89,
    featured: false,
    client: 'Eksperimen Interaktif (@zakiatha/trading-web)',
    role: 'Frontend Developer',
    duration: 'Live di Vercel',
    forWho: 'Pengguna yang ingin melihat antarmuka dashboard pasar & simulasi trading di browser',
    summary:
      'Aplikasi web simulasi dan tampilan trading yang dibangun menggunakan JavaScript murni, HTML, dan CSS—ringan tanpa ketergantungan berat dan langsung live di Vercel.',
    highlights: [
      'Antarmuka dashboard trading responsif yang berjalan mulus di browser.',
      'Dibangun dengan JavaScript murni (app.js) sehingga muat halaman sangat cepat.',
      'Cocok sebagai sandbox eksperimen tampilan grafik & simulasi transaksi.',
      'Dapat langsung dibuka di trading-web-drab.vercel.app.',
    ],
    problem:
      'Ingin menguji interaksi UI ala platform finansial/trading tanpa beban framework besar agar tetap ringan di perangkat apa pun.',
    solution:
      'Menulis logika interaksi bersih di app.js dan tata letak CSS yang rapi lalu menayangkannya secara langsung di Vercel.',
    architecture: [
      'Kode vanilla JavaScript (app.js) terpisah rapi dari markup HTML dan style.css.',
      'Zero heavy dependencies sehingga waktu muat awal sangat singkat.',
      'Integrasi deployment otomatis dari GitHub ke Vercel.',
    ],
    stack: ['JavaScript', 'HTML5', 'CSS3', 'Vercel'],
    metrics: [
      { value: 'Live Web', label: 'trading-web-drab.vercel.app' },
      { value: 'Vanilla JS', label: 'Super ringan tanpa bloat' },
      { value: 'Responsif', label: 'Nyaman di laptop & HP' },
    ],
    imageAlt: 'Diagram visual antarmuka dashboard dan alur data Trading Web',
    visualVariant: 'telemetry-grid',
    liveUrl: 'https://trading-web-drab.vercel.app',
    hasLiveDemo: true,
    repoUrl: 'https://github.com/zakiatha/trading-web',
    repoName: 'zakiatha/trading-web',
    language: 'JavaScript',
    languageColor: getLanguageColor('JavaScript'),
  },
  {
    id: 'rab-kkn-bendo',
    title: 'Paket Web KKN 120 Bendo',
    subtitle: 'Sistem RAB, laporan otomatis Python-SQLite, & jadwal harian KKN UIN 120 Bendo',
    category: 'Komunitas & KKN',
    year: 2026,
    impactScore: 91,
    featured: false,
    client: 'Tim KKN UIN 120 Bendo, Yogyakarta',
    role: 'Developer & Koordinator Digital KKN',
    duration: '4 Web Live (RAB, Jadwal, Masak, ARB)',
    forWho: 'Anggota kelompok KKN & bendahara lapangan yang butuh transparansi anggaran & jadwal',
    summary:
      'Rangkaian 4 web nyata yang dibangun langsung untuk kebutuhan KKN UIN 120 Bendo: pencatatan RAB dengan database SQLite & generator laporan Python, jadwal kegiatan, jadwal masak, dan arsip ARB.',
    highlights: [
      'Pencatatan anggaran RAB-KKN dilengkapi database SQLite (kkn_database.db) & skrip laporan Python.',
      'Terintegrasi dengan web jadwal kegiatan (jadwal-kegitn-kkn) & piket masak (jadwal-masak-kkn).',
      'Menghasilkan laporan otomatis dari data Excel & database lewat generate_report.py.',
      'Keempat web KKN langsung tayang online di Vercel untuk diakses seluruh anggota.',
    ],
    problem:
      'Saat KKN di lapangan, bendahara dan anggota sering kesulitan menyatukan catatan pengeluaran, draf Excel, jadwal piket masak, dan rundown kegiatan agar transparan untuk semua orang.',
    solution:
      'Membangun rangkaian aplikasi web ringan plus server & generator laporan Python sehingga keuangan dan jadwal harian KKN bisa dibuka lewat satu link dari HP.',
    architecture: [
      'Backend lokal & generator laporan Python (server.py, generate_report.py) dengan SQLite.',
      'Antarmuka web HTML super ringan yang cepat dibuka bahkan dengan sinyal desa terbatas.',
      'Empat repositori terpisah yang semuanya tayang live di Vercel.',
    ],
    stack: ['Python', 'SQLite', 'HTML & CSS', 'Vercel'],
    metrics: [
      { value: '4 Web Live', label: 'RAB, Jadwal, Masak & ARB' },
      { value: 'Python + DB', label: 'Generator laporan otomatis' },
      { value: 'UIN 120', label: 'Dipakai nyata di KKN Bendo' },
    ],
    imageAlt: 'Skema alur pencatatan keuangan SQLite dan generator laporan otomatis RAB KKN',
    visualVariant: 'cli-compiler',
    liveUrl: 'https://rab-kkn.vercel.app',
    hasLiveDemo: true,
    repoUrl: 'https://github.com/zakiatha/RAB-KKN',
    repoName: 'zakiatha/RAB-KKN',
    language: 'HTML',
    languageColor: getLanguageColor('HTML'),
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-jogja-studio',
    period: '2024 — Sekarang',
    role: 'Full-Stack Web & Interactive Developer',
    company: 'Proyek Independen & GitHub (@zakiatha)',
    location: 'Yogyakarta',
    summary:
      'Aktif membangun dan menayangkan aplikasi web nyata mulai dari etalase toko, pencatatan anggaran (RAB), absensi berbasis Supabase, monitoring jaringan AI (MONETA), sampai ruang web 3D interaktif.',
    highlights: [
      'Menayangkan 9+ aplikasi web langsung ke Vercel sehingga bisa langsung dibuka dan dicoba siapa saja.',
      'Membangun rangkaian 4 web operasional (RAB, Jadwal Kegiatan, Piket Masak, dan Arsip) untuk kebutuhan nyata KKN UIN 120 Bendo.',
    ],
  },
  {
    id: 'exp-frontend-team',
    period: '2022 — 2024',
    role: 'Web Builder & Kolaborator Produk Digital',
    company: 'Proyek Freelance & Komunitas Yogyakarta',
    location: 'Yogyakarta / Remote',
    summary:
      'Membantu teman, organisasi, dan pelaku usaha sekitar merapikan tampilan website, mengelola database online, dan mengubah pencatatan manual menjadi web yang mudah dipakai lewat HP.',
    highlights: [
      'Merancang antarmuka web ringan yang cepat dibuka tanpa membingungkan pengguna non-teknis.',
      'Terbiasa mengerjakan proyek end-to-end dari skema database SQL/Supabase sampai deployment.',
    ],
  },
];

export const NON_TECH_EXPERIENCES: NonTechExperienceItem[] = [
  {
    id: 'non-tech-barista',
    period: '2021 — 2022',
    role: 'Barista & Operasional Harian',
    place: 'Kedai Kopi Lokal',
    location: 'Yogyakarta',
    category: 'Kuliner & Pelayanan',
    story:
      'Sebelum fokus penuh di dunia programming, saya sempat bekerja di balik bar kopi—meracik minuman, melayani pelanggan di jam sibuk, sampai menghitung stok bahan menjelang tutup toko.',
    lessonLearned:
      'Dari sini saya belajar langsung arti empati pengguna: aplikasi yang bagus harus tetap gampang dipakai walau orangnya lagi sibuk dan antrean panjang.',
  },
  {
    id: 'non-tech-event',
    period: '2022 — 2023',
    role: 'Koordinator Operasional & Logistik Lapangan',
    place: 'Komunitas & Kegiatan KKN / Pemuda Jogja',
    location: 'Yogyakarta',
    category: 'Manajemen Acara & Lapangan',
    story:
      'Terlibat mengatur jadwal kegiatan, logistik lapangan, pembagian tugas harian, hingga mencari solusi cepat ketika rencana berubah mendadak di lokasi.',
    lessonLearned:
      'Justru dari pengalaman lapangan inilah lahir web jadwal, piket masak, dan RAB KKN—karena saya tahu persis repotnya koordinasi tanpa alat bantu yang rapi.',
  },
  {
    id: 'non-tech-umkm',
    period: '2020 — 2021',
    role: 'Desainer Katalog & Admin Pesanan UMKM',
    place: 'Usaha Kuliner & Kerajinan Lokal',
    location: 'Yogyakarta',
    category: 'Kreatif & Bisnis Kecil',
    story:
      'Membantu usaha sekitar membuat desain menu, katalog media sosial, membalas chat calon pembeli dengan sabar, serta merapikan catatan pesanan harian.',
    lessonLearned:
      'Membantu saya paham cara pandang orang non-teknis: desain yang berhasil bukan yang paling rumit, melainkan yang langsung jelas saat pertama kali dilihat.',
  },
];

export const TECH_STACK_GROUPS = [
  {
    category: 'Tampilan & Web Interaktif',
    items: ['HTML5 & CSS3', 'JavaScript', 'TypeScript', 'React & Tailwind', 'Three.js (3D)'],
  },
  {
    category: 'Backend, Sistem & AI',
    items: ['Node.js & Express', 'Rust', 'Python', 'Blackbox Exporter', 'REST API'],
  },
  {
    category: 'Database & Deployment',
    items: ['Supabase', 'PostgreSQL / PLpgSQL', 'SQLite', 'Docker Compose', 'Vercel & GitHub'],
  },
  {
    category: 'Bekal Non-Teknis',
    items: ['Empati Pengguna', 'Komunikasi Santai', 'Koordinasi Lapangan', 'Desain Ramah Pemula'],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-bagas',
    name: 'Bagas Prasetyo',
    role: 'Pemilik Kedai',
    organization: 'Kopi Ruang Teduh, Yogyakarta',
    quote:
      'Enaknya kerja bareng Zakiatha itu dia ngerti banget kondisi lapangan. Setiap ide langsung dibikinin versi web yang simpel, ringan dibuka di HP, dan gampang dipahami siapa saja.',
  },
  {
    id: 'testi-laras',
    name: 'Larasati Putri',
    role: 'Koordinator Kegiatan',
    organization: 'Komunitas & Tim KKN Yogyakarta',
    quote:
      'Waktu koordinasi kegiatan dan anggaran, Zakiatha langsung bikinin web RAB sama jadwal harian yang bisa diakses semua anggota lewat HP. Jelas banget bedanya, kerja tim jadi jauh lebih rapi.',
  },
];

export const CONTACT_INFO = {
  email: 'zakiatham2004@gmail.com',
  location: 'Yogyakarta, Indonesia',
  timezone: 'WIB (UTC+7)',
  responseTime: 'Biasanya balas cepat dalam < 12 jam',
  githubUrl: 'https://github.com/zakiatha',
  linkedinUrl: 'https://linkedin.com/in/zakiatha',
  availability:
    'Terbuka untuk pembuatan website & aplikasi, proyek freelance, kolaborasi seru, atau sekadar ngopi bareng di Yogyakarta.',
};

export const CONTACT_TOPICS: ContactTopicOption[] = [
  {
    id: 'build-app',
    title: 'Bikin Website / Aplikasi',
    shortDesc: 'Punya ide toko online, web profil, aplikasi RAB/absensi, atau sistem custom.',
    inquiryType: 'Pengembangan Aplikasi Web & Produk Digital',
    placeholder:
      'Ceritain sedikit tentang website atau aplikasi yang ingin kamu buat—misalnya untuk usaha apa, fitur utama yang dibutuhkan, atau target kapan ingin mulai...',
    showBudget: true,
  },
  {
    id: 'collab',
    title: 'Kolaborasi & Freelance',
    shortDesc: 'Butuh partner frontend, full-stack, atau web 3D untuk timmu.',
    inquiryType: 'Kolaborasi Tim & Proyek Freelance',
    placeholder:
      'Halo Zakiatha! Ceritakan sedikit soal tim atau proyek yang sedang dikerjakan, dan di bagian mana saya bisa ikut bantu...',
    showBudget: true,
  },
  {
    id: 'consult',
    title: 'Tanya & Diskusi Teknis',
    shortDesc: 'Mau tukar pikiran soal proyek GitHub, tampilan UI, Supabase, atau fitur 3D.',
    inquiryType: 'Diskusi & Konsultasi Teknis Santai',
    placeholder:
      'Lagi ketemu kendala atau bingung pilih teknologi buat proyekmu? Tulis aja pertanyaannya di sini dengan santai...',
    showBudget: false,
  },
  {
    id: 'coffee',
    title: 'Sapa & Ngopi di Jogja',
    shortDesc: 'Cuma mau kenalan, silaturahmi, atau ngobrol bareng di Yogyakarta.',
    inquiryType: 'Kenalan & Ngopi Santai di Yogyakarta',
    placeholder:
      'Halo Zakiatha! Boleh banget tinggalin sapaan, ajakan kenalan, atau rekomendasi kedai kopi asyik di Jogja...',
    showBudget: false,
  },
];

export const PROJECT_INQUIRY_TYPES = CONTACT_TOPICS.map((t) => t.inquiryType);

export const BUDGET_RANGES = [
  'Belum pasti, yuk ngobrol dulu',
  'Skala UMKM / Personal (< Rp 10 jt)',
  'Skala Bisnis / Startup (Rp 10 jt – Rp 35 jt)',
  'Skala Lengkap / Custom (> Rp 35 jt)',
  'Kolaborasi / Penuh Waktu',
];
