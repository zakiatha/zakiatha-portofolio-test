import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, CheckCircle2, Copy, Github, Users, X } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onDiscussProject: (projectTitle: string) => void;
}

export function ProjectModal({
  project,
  onClose,
  onDiscussProject,
}: ProjectModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!project) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      setCopiedLink(false);
    };
  }, [project, onClose]);

  const handleCopyUrl = async () => {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(project.repoUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 short-landscape:p-2"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/80"
            aria-hidden="true"
          />

          {/* Dialog Panel */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#111114] sm:rounded-2xl"
          >
            {/* Top sticky close header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-[#111114] sm:px-6 sm:py-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                <span className="font-medium text-blue-600 dark:text-blue-400">
                  {project.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums-mono">{project.year}</span>
                <span aria-hidden="true">·</span>
                <span>{project.client}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail proyek"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer sm:h-10 sm:w-10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Visual Media */}
            <div className="overflow-hidden border-b border-zinc-200 dark:border-zinc-800 short-landscape:max-h-[175px]">
              <ProjectVisual project={project} aspectClass="aspect-[16/9]" />
            </div>

            {/* Content Body */}
            <div className="p-4 sm:p-8">
              <div className="flex flex-col gap-4 sm:gap-6 md:flex-row md:items-start md:justify-between">
                <div className="max-w-2xl">
                  <h2
                    id="project-modal-title"
                    className="font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-3xl"
                  >
                    {project.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:mt-2 sm:text-base">
                    {project.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {project.hasLiveDemo && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 whitespace-nowrap"
                    >
                      <span>Buka Web Live</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{project.repoName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Tersalin</span>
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

              {/* Plain-language Target Audience */}
              <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-blue-50/75 px-4 py-3 text-sm text-zinc-700 dark:bg-blue-950/30 dark:text-zinc-200">
                <Users
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
                    Dibuat khusus untuk:{' '}
                  </strong>
                  {project.forWho}
                </span>
              </div>

              {/* All Built Features Highlighted */}
              <div className="mt-6 rounded-xl border border-zinc-200 bg-[#FAFAFB] p-5 dark:border-zinc-800 dark:bg-[#16171E]">
                <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  Apa saja isi & fitur di dalam {project.title}?
                </h3>
                <ul className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.highlights.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quantitative Proof Strip */}
              <div className="mt-6 grid grid-cols-3 gap-3 border-y border-zinc-200 py-4 dark:border-zinc-800 sm:mt-8 sm:gap-6 sm:py-6">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="tabular-nums-mono text-lg font-medium tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Context Metadata Row */}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <div>
                  <span className="text-zinc-400 dark:text-zinc-500">Peran: </span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">{project.role}</span>
                </div>
                <div>
                  <span className="text-zinc-400 dark:text-zinc-500">Lama pengerjaan: </span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">{project.duration}</span>
                </div>
                <div>
                  <span className="text-zinc-400 dark:text-zinc-500">Teknologi: </span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {project.stack.join(' · ')}
                  </span>
                </div>
              </div>

              {/* Narrative: Cerita Masalah & Solusi */}
              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
                    Kenapa Proyek Ini Dibuat?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {project.problem}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
                    Bagaimana Saya Menyelesaikannya?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Technical Highlights */}
              <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
                  Di Balik Layar (Teknis Ringkas)
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {project.architecture.map((point, index) => (
                    <li key={point} className="flex gap-3">
                      <span className="tabular-nums-mono pt-0.5 text-xs text-blue-600 dark:text-blue-400 shrink-0">
                        0{index + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom CTA */}
              <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800 sm:flex-row sm:items-center">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Punya ide mirip {project.title} atau mau tanya-tanya soal cara bikinnya?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const title = project.title;
                    onClose();
                    onDiscussProject(title);
                  }}
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap cursor-pointer"
                >
                  Ngobrolin Proyek Serupa
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
