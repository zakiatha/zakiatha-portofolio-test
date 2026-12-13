import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Copy,
  Gauge,
  Github,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Rocket,
  Send,
  SlidersHorizontal,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BUDGET_RANGES,
  CONTACT_INFO,
  CONTACT_TOPICS,
} from '../data/portfolioData';
import {
  ContactFormErrors,
  ContactFormValues,
  SubmittedInquiry,
  createInquiryRecord,
  hasContactErrors,
  validateContactForm,
} from '../utils/portfolioLogic';
import {
  BriefEvaluationResult,
  SAMPLE_BRIEFS,
  formatPercent,
  validateEvaluationPayload,
} from '../utils/decisionHelpers';

const STORAGE_KEY = 'zakiatha-portfolio-inquiries';

interface ContactViewProps {
  draftTopic: string | null;
  onClearDraftTopic: () => void;
}

function loadStoredInquiries(): SubmittedInquiry[] {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem('raka-portfolio-inquiries');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getJogjaTimeString(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return 'WIB';
  }
}

function getTopicIcon(id: string) {
  switch (id) {
    case 'build-app':
      return Rocket;
    case 'collab':
      return Users;
    case 'consult':
      return MessageSquare;
    default:
      return Coffee;
  }
}

export function ContactView({
  draftTopic,
  onClearDraftTopic,
}: ContactViewProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(CONTACT_TOPICS[0].id);
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    inquiryType: CONTACT_TOPICS[0].inquiryType,
    budget: BUDGET_RANGES[0],
    message: draftTopic
      ? `Halo Zakiatha, saya tertarik ngobrol soal proyek atau ide yang mirip dengan ${draftTopic}.`
      : '',
  });

  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [latestSubmission, setLatestSubmission] = useState<SubmittedInquiry | null>(null);
  const [history, setHistory] = useState<SubmittedInquiry[]>(() => loadStoredInquiries());
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [jogjaClock, setJogjaClock] = useState<string>(() => getJogjaTimeString());

  // Calibrated Gemini Decisions API evaluation state
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<BriefEvaluationResult | null>(null);

  const activeTopic =
    CONTACT_TOPICS.find((t) => t.id === selectedTopicId) ?? CONTACT_TOPICS[0];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setJogjaClock(getJogjaTimeString());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (draftTopic) {
      setSelectedTopicId('build-app');
      setValues((prev) => ({
        ...prev,
        inquiryType: CONTACT_TOPICS[0].inquiryType,
        message: `Halo Zakiatha, saya tertarik ngobrol soal proyek atau ide yang mirip dengan ${draftTopic}.`,
      }));
      setLatestSubmission(null);
      setEvaluation(null);
      onClearDraftTopic();
    }
  }, [draftTopic, onClearDraftTopic]);

  const handleSelectTopic = (topicId: string) => {
    const found = CONTACT_TOPICS.find((t) => t.id === topicId);
    if (!found) return;
    setSelectedTopicId(found.id);
    setLatestSubmission(null);
    setValues((prev) => ({
      ...prev,
      inquiryType: found.inquiryType,
      budget: found.showBudget ? prev.budget : 'Tidak perlu budget (Obrolan santai)',
    }));
    if (errors.inquiryType) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.inquiryType;
        return next;
      });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    }
  };

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof ContactFormErrors]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof ContactFormErrors];
        return next;
      });
    }
    if (field === 'message') {
      setEvaluationError(null);
    }
  };

  const handleApplySampleBrief = (sample: (typeof SAMPLE_BRIEFS)[number]) => {
    setSelectedTopicId('build-app');
    setLatestSubmission(null);
    setEvaluationError(null);
    setValues((prev) => ({
      ...prev,
      inquiryType: sample.inquiryType,
      budget: sample.budget,
      message: sample.message,
    }));
  };

  const handleEvaluateBrief = async () => {
    const clientError = validateEvaluationPayload(values);
    if (clientError) {
      setEvaluationError(clientError);
      return;
    }

    setEvaluating(true);
    setEvaluationError(null);

    try {
      const response = await fetch('/api/evaluate-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          inquiryType: values.inquiryType,
          budget: values.budget,
          message: values.message,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setEvaluation(null);
        setEvaluationError(
          typeof data?.error === 'string'
            ? data.error
            : 'Belum bisa memeriksa brief saat ini. Coba beberapa saat lagi ya.'
        );
        return;
      }

      setEvaluation(data as BriefEvaluationResult);
    } catch {
      setEvaluation(null);
      setEvaluationError(
        'Koneksi ke layanan pengecekan brief sedang terganggu. Kamu tetap bisa langsung mengirim pesan ke Zakiatha!'
      );
    } finally {
      setEvaluating(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);

    if (hasContactErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    const record = createInquiryRecord(values);
    const updatedHistory = [record, ...history].slice(0, 5);
    setHistory(updatedHistory);
    setLatestSubmission(record);
    setErrors({});

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch {
      // Ignore storage quota errors cleanly
    }

    setValues({
      name: '',
      email: '',
      inquiryType: activeTopic.inquiryType,
      budget: activeTopic.showBudget ? BUDGET_RANGES[0] : 'Tidak perlu budget (Obrolan santai)',
      message: '',
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    setLatestSubmission(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-5 sm:px-8 sm:pt-12 short-landscape:px-5 short-landscape:pt-4">
      {/* Warm, Uncomplicated Opening */}
      <div className="max-w-2xl">
        <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 sm:text-xs">
          Kontak Zakiatha · Yogyakarta
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-4xl short-landscape:text-2xl">
          Yuk, ngobrol santai dulu!
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:mt-3 sm:text-base">
          Tidak harus langsung punya rencana yang matang. Mau bikin website, kolaborasi proyek, tanya hal teknis, atau sekadar kenalan dan ngopi di Jogja—semuanya boleh banget.
        </p>
      </div>

      {/* Quick Direct Channels Strip (3 Clean Cards — Easy to Scan) */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-8 sm:gap-4 md:grid-cols-3 short-landscape:grid-cols-3">
        {/* Card 1: Yogyakarta Location & Live Time */}
        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121318] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
              <span>Domisili</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>{jogjaClock} WIB</span>
            </span>
          </div>
          <div className="mt-2.5 sm:mt-3">
            <p className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50 sm:text-base">
              {CONTACT_INFO.location}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Bisa diskusi online jarak jauh atau ketemu ngopi langsung di area Jogja.
            </p>
          </div>
        </div>

        {/* Card 2: One-Click Copy Email */}
        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121318] sm:p-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <Mail className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
            <span>Email Langsung</span>
          </span>
          <div className="mt-2.5 sm:mt-3">
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="block truncate font-display text-sm font-semibold text-zinc-950 transition-colors hover:text-blue-600 dark:text-zinc-50 dark:hover:text-blue-400 sm:text-base"
            >
              {CONTACT_INFO.email}
            </a>
            <div className="mt-2 flex items-center justify-between gap-2 sm:mt-2.5">
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {CONTACT_INFO.responseTime}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Card 3: GitHub & LinkedIn */}
        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121318] sm:p-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <Github className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
            <span>Profil Online</span>
          </span>
          <div className="mt-2.5 space-y-2 sm:mt-3">
            <a
              href={CONTACT_INFO.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between rounded-lg bg-[#FAFAFB] px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:bg-[#181A22] dark:text-zinc-200 dark:hover:bg-blue-950/40 dark:hover:text-blue-400"
            >
              <span>GitHub · @zakiatha</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={CONTACT_INFO.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between rounded-lg bg-[#FAFAFB] px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:bg-[#181A22] dark:text-zinc-200 dark:hover:bg-blue-950/40 dark:hover:text-blue-400"
            >
              <span>LinkedIn · Zakiatha</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* INTERACTIVE 2-STEP GUIDED CONTACT COMPOSER                        */}
      {/* ================================================================= */}
      <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#121318] sm:mt-8 sm:p-8">
        <AnimatePresence mode="wait">
          {latestSubmission ? (
            <motion.div
              key="receipt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mx-auto max-w-xl space-y-6 py-6 text-center"
              data-testid="contact-success-receipt"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>

              <div>
                <p className="tabular-nums-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Kode Pesan · {latestSubmission.id}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
                  Makasih banyak, {latestSubmission.name}!
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Pesanmu sudah rapi tersimpan. Zakiatha akan segera membaca dan membalas ke{' '}
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {latestSubmission.email}
                  </span>{' '}
                  secepatnya (biasanya kurang dari 12 jam).
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-[#FAFAFB] p-4 text-left text-sm dark:border-zinc-800 dark:bg-[#171922]">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-zinc-500 dark:text-zinc-400">Topik</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {latestSubmission.inquiryType}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-zinc-500 dark:text-zinc-400">Skala / Catatan</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {latestSubmission.budget}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLatestSubmission(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
              >
                Kirim Pesan Lainnya
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-8"
            >
              {/* STEP 1: INTERACTIVE TOPIC CARDS */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-xs font-semibold text-white shrink-0">
                    1
                  </span>
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 sm:text-lg">
                    Mau ngobrolin apa hari ini?
                  </h2>
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Klik salah satu kartu di bawah ini biar formulirnya langsung menyesuaikan kebutuhanmu.
                </p>

                <div
                  role="radiogroup"
                  aria-label="Pilih topik obrolan"
                  className="mt-3.5 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3 lg:grid-cols-4 short-landscape:grid-cols-4"
                >
                  {CONTACT_TOPICS.map((topic) => {
                    const Icon = getTopicIcon(topic.id);
                    const isActive = selectedTopicId === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        data-testid={`topic-card-${topic.id}`}
                        onClick={() => handleSelectTopic(topic.id)}
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer sm:p-4 ${
                          isActive
                            ? 'border-blue-600 bg-blue-50/70 shadow-xs dark:border-blue-500 dark:bg-blue-950/30'
                            : 'border-zinc-200 bg-[#FAFAFB] hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#161820] dark:hover:border-zinc-700'
                        }`}
                      >
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${
                            isActive
                              ? 'bg-blue-600 text-white'
                              : 'bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <p className="mt-2 font-display text-xs font-semibold leading-snug text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-sm">
                          {topic.title}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-xs">
                          {topic.shortDesc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2: SIMPLE PERSONALIZED FORM */}
              <div className="space-y-5 border-t border-zinc-200 pt-5 dark:border-zinc-800 sm:space-y-6 sm:pt-7">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-xs font-semibold text-white shrink-0">
                    2
                  </span>
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 sm:text-lg">
                    Kenalan singkat & tulis pesanmu
                  </h2>
                </div>

                {/* Name + Email */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 short-landscape:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                    >
                      Nama Panggilan / Lengkap
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={values.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Contoh: Dimas / Sinta"
                      className={`mt-2 h-11 w-full rounded-xl border bg-[#FAFAFB] px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 dark:bg-[#0B0C10] dark:text-zinc-100 dark:placeholder:text-zinc-600 ${
                        errors.name
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                          : 'border-zinc-200 focus:border-blue-500 focus:ring-blue-500/20 dark:border-zinc-800'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                    >
                      Alamat Email (untuk balasan)
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="kamu@email.com"
                      className={`mt-2 h-11 w-full rounded-xl border bg-[#FAFAFB] px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 dark:bg-[#0B0C10] dark:text-zinc-100 dark:placeholder:text-zinc-600 ${
                        errors.email
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                          : 'border-zinc-200 focus:border-blue-500 focus:ring-blue-500/20 dark:border-zinc-800'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Clickable Budget / Scale Chips (only shown for project & collaboration topics) */}
                {activeTopic.showBudget && (
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-200">
                      Kira-kira skala proyeknya di kisaran mana?{' '}
                      <span className="font-normal text-zinc-500 dark:text-zinc-400">
                        (opsional, santai saja)
                      </span>
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {BUDGET_RANGES.map((range) => {
                        const selected = values.budget === range;
                        return (
                          <button
                            key={range}
                            type="button"
                            onClick={() => handleChange('budget', range)}
                            aria-pressed={selected}
                            className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                              selected
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-zinc-200 bg-[#FAFAFB] text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#161820] dark:text-zinc-300 dark:hover:border-zinc-600'
                            }`}
                          >
                            {range}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Message Composer with 1-click Inspiration Starters */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                    >
                      Ceritakan Ide atau Pesanmu
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">
                        Coba contoh:
                      </span>
                      {SAMPLE_BRIEFS.map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => handleApplySampleBrief(sample)}
                          className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:border-blue-500/60 hover:text-blue-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-blue-400 cursor-pointer"
                        >
                          {sample.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={values.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder={activeTopic.placeholder}
                    className={`mt-2 w-full rounded-xl border bg-[#FAFAFB] p-4 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 dark:bg-[#0B0C10] dark:text-zinc-100 dark:placeholder:text-zinc-600 ${
                      errors.message
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-zinc-200 focus:border-blue-500 focus:ring-blue-500/20 dark:border-zinc-800'
                    }`}
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    {errors.message ? (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    ) : (
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Tulis pakai bahasa santai saja—kamu juga bisa klik tombol cek skala otomatis sebelum mengirim.
                      </span>
                    )}
                    <span className="tabular-nums-mono text-xs text-zinc-400 dark:text-zinc-500">
                      {values.message.trim().length} karakter
                    </span>
                  </div>
                </div>

                {/* Evaluation Error Banner */}
                {evaluationError && (
                  <div
                    role="alert"
                    data-testid="brief-evaluation-error"
                    className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-xs text-red-700 dark:text-red-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{evaluationError}</span>
                  </div>
                )}

                {/* Calibrated Brief Evaluation Result Panel */}
                {evaluation && (
                  <section
                    aria-label="Hasil cek arah dan skala brief"
                    data-testid="brief-evaluation-result"
                    className="space-y-4 rounded-xl border border-blue-500/30 bg-[#F8FAFC] p-4 dark:bg-[#0B0D14] sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
                      <div className="flex items-center gap-2">
                        <Gauge className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                        <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          Rekomendasi Jalur & Skala Brief Otomatis
                        </h3>
                      </div>
                      <span className="tabular-nums-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                        {evaluation.actionable.isReady
                          ? `Sudah Jelas & Siap Dibahas (${formatPercent(evaluation.actionable.probability)})`
                          : `Bisa Ditambah Detail Sedikit Lagi (${formatPercent(evaluation.actionable.probability)})`}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-zinc-500 dark:text-zinc-400">
                          Paling Cocok di Jalur
                        </span>
                        <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                          {evaluation.recommendedTrack.label} · Keyakinan{' '}
                          {formatPercent(evaluation.recommendedTrack.confidence)}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {evaluation.recommendedTrack.probabilities.slice(0, 3).map((item) => (
                          <div key={item.id} className="space-y-1">
                            <div className="flex justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
                              <span>{item.label}</span>
                              <span className="tabular-nums-mono">
                                {formatPercent(item.probability)}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                              <div
                                className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                                style={{ width: formatPercent(item.probability) }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-800 sm:grid-cols-2">
                      <div className="space-y-1.5 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#11131C]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-600 dark:text-zinc-400">
                            Tingkat Kompleksitas
                          </span>
                          <span className="tabular-nums-mono font-semibold text-zinc-950 dark:text-zinc-50">
                            {evaluation.complexity.score.toFixed(1)} / {evaluation.complexity.maxScore}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: formatPercent(evaluation.complexity.normalized) }}
                          />
                        </div>
                        <p className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                          {evaluation.complexity.topLabel}
                        </p>
                      </div>

                      <div className="space-y-1.5 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#11131C]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-600 dark:text-zinc-400">
                            Tingkat Urgensi
                          </span>
                          <span className="tabular-nums-mono font-semibold text-zinc-950 dark:text-zinc-50">
                            {evaluation.urgency.score.toFixed(1)} / {evaluation.urgency.maxScore}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: formatPercent(evaluation.urgency.normalized) }}
                          />
                        </div>
                        <p className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                          {evaluation.urgency.topLabel}
                        </p>
                      </div>
                    </div>
                  </section>
                )}

                {/* Clear Action Row */}
                <div className="flex flex-col items-stretch justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleEvaluateBrief}
                    disabled={evaluating}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 dark:border-zinc-700 dark:bg-[#0D0E13] dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
                  >
                    {evaluating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Menganalisis Brief...</span>
                      </>
                    ) : (
                      <>
                        <SlidersHorizontal className="h-4 w-4 text-blue-500" aria-hidden="true" />
                        <span>Cek Arah & Skala Brief</span>
                      </>
                    )}
                  </button>

                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Kirim Pesan ke Zakiatha</span>
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Persisted Local History of Sent Messages */}
      {history.length > 0 && (
        <section
          aria-labelledby="sent-history-heading"
          className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#121318]"
          data-testid="sent-history-section"
        >
          <div className="flex items-center justify-between gap-4">
            <h2
              id="sent-history-heading"
              className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Riwayat Pesan yang Pernah Kamu Kirim ({history.length})
            </h2>
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition-colors hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bersihkan</span>
            </button>
          </div>

          <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
            {history.map((item) => (
              <li key={item.id} className="py-3.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {item.name} · {item.inquiryType}
                  </span>
                  <span className="tabular-nums-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {item.id} · {formatTimestamp(item.submittedAt)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                  {item.message}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
