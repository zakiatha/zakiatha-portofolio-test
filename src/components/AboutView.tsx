import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Compass,
  Github,
  HeartHandshake,
  MapPin,
  Sparkles,
} from 'lucide-react';
import {
  CONTACT_INFO,
  EXPERIENCES,
  HERO_PORTRAIT,
  NON_TECH_EXPERIENCES,
  PageId,
  TECH_STACK_GROUPS,
  TESTIMONIALS,
} from '../data/portfolioData';

interface AboutViewProps {
  onNavigate: (page: PageId) => void;
}

export function AboutView({ onNavigate }: AboutViewProps) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-8 sm:pt-12 short-landscape:px-5 short-landscape:pt-4">
      {/* Warm Humanized Bio Header */}
      <section
        aria-labelledby="about-heading"
        className="grid grid-cols-1 items-start gap-6 border-b border-zinc-200 pb-8 dark:border-zinc-800/90 sm:gap-10 sm:pb-14 lg:grid-cols-12 short-landscape:grid-cols-12 short-landscape:gap-6 short-landscape:pb-8"
      >
        <div className="lg:col-span-5 short-landscape:col-span-5">
          <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 sm:text-xs">
            Kenalan Lebih Dekat · Yogyakarta
          </p>
          <h1
            id="about-heading"
            className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-4xl short-landscape:text-xl"
          >
            Halo, saya Zakiatha. Saya bikin teknologi yang tetap terasa dekat dengan manusianya.
          </h1>

          <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 sm:mt-6">
            <img
              src={HERO_PORTRAIT.src}
              alt={HERO_PORTRAIT.alt}
              loading="lazy"
              className="aspect-[16/10] max-h-[210px] w-full object-cover sm:max-h-none short-landscape:max-h-[165px]"
            />
          </div>
        </div>

        <div className="space-y-3.5 text-[13px] leading-[1.7] text-zinc-600 dark:text-zinc-300 sm:space-y-5 sm:text-base sm:leading-[1.78] lg:col-span-7 lg:pt-7 short-landscape:col-span-7">
          <p>
            Terima kasih sudah mampir! Saya <strong className="font-semibold text-zinc-950 dark:text-zinc-50">Zakiatha</strong>,
            seorang programmer full-stack yang tinggal dan berkarya di{' '}
            <strong className="font-semibold text-zinc-950 dark:text-zinc-50">Yogyakarta</strong>.
            Sehari-hari saya senang membangun aplikasi web, antarmuka 3D yang interaktif,
            dan alat-alat kecil yang bikin pekerjaan orang lain jadi jauh lebih enteng.
          </p>
          <p>
            Perjalanan saya tidak langsung dimulai dari layar monitor yang penuh baris kode.
            Sebelum fokus di dunia pemrograman, saya sempat merasakan kerja langsung di lapangan—mulai
            dari meracik kopi di balik meja bar, membantu UMKM jualan, sampai jadi panitia logistik
            acara komunitas. Justru dari pengalaman-pengalaman itulah saya jadi sadar satu hal penting:
            <em className="text-zinc-900 dark:text-zinc-100">
              {' '}aplikasi yang hebat bukan yang paling rumit secara teknis, tapi yang paling enak dan tidak bikin bingung saat dipakai orang sungguhan.
            </em>
          </p>
          <p>
            Kalau sedang tidak ngoding, biasanya saya lagi main game buat melepas penat,
            eksplor kedai kopi lokal di Jogja, atau ngobrol bareng teman soal ide proyek seru berikutnya.
          </p>

          <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3 sm:gap-3 sm:pt-3 short-landscape:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#121318] sm:p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                <span>Domisili</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                {CONTACT_INFO.location}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#121318] sm:p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <HeartHandshake className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                <span>Gaya Kerja</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Santai, jujur & terukur
              </p>
            </div>

            <a
              href={CONTACT_INFO.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-zinc-200 bg-white p-3 transition-colors hover:border-blue-500 dark:border-zinc-800 dark:bg-[#121318] dark:hover:border-blue-500 sm:p-4"
            >
              <p className="flex items-center justify-between gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Github className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                  <span>GitHub Asli</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-blue-500" aria-hidden="true" />
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-950 group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                github.com/zakiatha
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* NON-PROGRAMMING WORK EXPERIENCE ("DI LUAR DUNIA CODING")          */}
      {/* ================================================================= */}
      <section
        aria-labelledby="non-tech-heading"
        data-testid="non-tech-experience-section"
        className="py-9 sm:py-16"
      >
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400 sm:text-xs">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cerita di Luar Dunia Coding</span>
          </p>
          <h2
            id="non-tech-heading"
            className="mt-1.5 font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-3xl"
          >
            Pernah Bekerja di Mana Saja Selain Programming?
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:mt-2.5 sm:text-base">
            Buat saya, pengalaman kerja di luar IT justru jadi bekal paling berharga saat merancang aplikasi—karena saya pernah merasakan sendiri rasanya melayani pelanggan, dikejar waktu di lapangan, dan membantu usaha kecil bertumbuh.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-8 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 short-landscape:grid-cols-3">
          {NON_TECH_EXPERIENCES.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#121318] sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                  <span className="font-medium text-amber-700 dark:text-amber-400">
                    {item.category}
                  </span>
                  <span className="tabular-nums-mono text-zinc-500 dark:text-zinc-400">
                    {item.period}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-lg">
                  {item.role}
                </h3>
                <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {item.place} · {item.location}
                </p>

                <p className="mt-3 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300 sm:mt-4 sm:text-sm">
                  {item.story}
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-50/70 p-4 dark:bg-blue-950/25">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Yang saya bawa ke dunia coding:</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {item.lessonLearned}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* PROGRAMMING & DIGITAL PRODUCT EXPERIENCE                          */}
      {/* ================================================================= */}
      <section
        aria-labelledby="experience-heading"
        className="border-t border-zinc-200 py-9 dark:border-zinc-800/90 sm:py-14"
      >
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400 sm:text-xs">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Perjalanan Programming</span>
          </p>
          <h2
            id="experience-heading"
            className="mt-1.5 font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-3xl"
          >
            Pengalaman di Dunia Pemrograman & Produk Web
          </h2>
        </div>

        <div className="mt-5 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800/90 dark:border-zinc-800/90 sm:mt-8">
          {EXPERIENCES.map((exp) => (
            <article
              key={exp.id}
              className="grid grid-cols-1 gap-3.5 py-5 sm:gap-6 sm:py-8 lg:grid-cols-12 short-landscape:grid-cols-12"
            >
              <div className="lg:col-span-4 short-landscape:col-span-4">
                <p className="tabular-nums-mono text-[11px] font-medium text-blue-600 dark:text-blue-400 sm:text-xs">
                  {exp.period}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-zinc-950 dark:text-zinc-100 sm:mt-2 sm:text-lg">
                  {exp.role}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-sm">
                  {exp.company} · {exp.location}
                </p>
              </div>

              <div className="lg:col-span-8 short-landscape:col-span-8">
                <p className="text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
                  {exp.summary}
                </p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:mt-4 sm:space-y-2 sm:text-sm">
                  {exp.highlights.map((item) => (
                    <li key={item} className="flex gap-2.5 sm:gap-3">
                      <span aria-hidden="true" className="text-blue-500">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Tech & Soft Skills Matrix */}
      <section aria-labelledby="stack-heading" className="py-7 sm:py-10">
        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:text-xs">
          Alat Bantu Sehari-Hari
        </p>
        <h2
          id="stack-heading"
          className="mt-1.5 font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-3xl"
        >
          Teknologi & Bekal Kolaborasi
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-6 lg:grid-cols-4 short-landscape:grid-cols-4">
          {TECH_STACK_GROUPS.map((group) => (
            <div
              key={group.category}
              className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#121318] sm:rounded-2xl sm:p-5"
            >
              <h3 className="font-display text-xs font-semibold text-zinc-950 dark:text-zinc-100 sm:text-sm">
                {group.category}
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 sm:mt-3.5 sm:space-y-2 sm:text-sm">
                {group.items.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Humanized Testimonials & Friendly Next Steps */}
      <section
        aria-labelledby="testimonials-heading"
        className="mt-8 border-t border-zinc-200 pt-9 dark:border-zinc-800/90 sm:mt-12 sm:pt-14"
      >
        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:text-xs">
          Kata Mereka
        </p>
        <h2
          id="testimonials-heading"
          className="mt-1.5 font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-3xl"
        >
          Cerita dari Teman & Klien yang Pernah Kerja Bareng
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-8 sm:gap-8 md:grid-cols-2 short-landscape:grid-cols-2">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121318] sm:p-7"
            >
              <blockquote className="text-[13px] leading-[1.7] text-zinc-700 dark:text-zinc-300 sm:text-base sm:leading-[1.8]">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800 sm:mt-6 sm:pt-4">
                <p className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  {item.name}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {item.role} · {item.organization}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121318] sm:mt-12 sm:p-6">
          <div>
            <p className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
              Penasaran sama hasil karyanya atau mau ngobrol langsung?
            </p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Kamu bisa lihat proyek-proyek saya dulu atau langsung kirim sapaan ke halaman kontak.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
            >
              <span>Lihat Proyek & GitHub</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap cursor-pointer"
            >
              <span>Ajak Ngobrol</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
