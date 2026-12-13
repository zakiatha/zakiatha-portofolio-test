import { ArrowUpRight } from 'lucide-react';
import { CONTACT_INFO, PageId } from '../data/portfolioData';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-14 border-t border-zinc-200 bg-[#FAFAFB] dark:border-zinc-800/80 dark:bg-[#09090B] sm:mt-24">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-8 sm:gap-8 sm:px-8 sm:py-12 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Zakiatha
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
            {CONTACT_INFO.location} · {CONTACT_INFO.timezone}
          </p>
        </div>

        <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400 sm:gap-x-6 sm:text-sm">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100 whitespace-nowrap cursor-pointer"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100 whitespace-nowrap cursor-pointer"
          >
            Proyek
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100 whitespace-nowrap cursor-pointer"
          >
            Tentang
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100 whitespace-nowrap cursor-pointer"
          >
            Kontak
          </button>
          <a
            href={CONTACT_INFO.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-zinc-950 dark:hover:text-zinc-100 whitespace-nowrap"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={CONTACT_INFO.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-zinc-950 dark:hover:text-zinc-100 whitespace-nowrap"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>

        <div className="flex items-center justify-between gap-4 md:justify-end">
          <p className="text-[11px] text-zinc-500 dark:text-zinc-500 sm:text-xs sm:whitespace-nowrap">
            © 2026 Zakiatha · Dibuat dengan hangat dari Yogyakarta
          </p>
        </div>
      </div>
    </footer>
  );
}
