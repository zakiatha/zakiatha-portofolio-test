import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { PageId } from '../data/portfolioData';
import { ThemeMode } from '../utils/portfolioLogic';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'projects', label: 'Proyek' },
  { id: 'about', label: 'Tentang' },
  { id: 'contact', label: 'Kontak' },
];

export function Navbar({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFB]/95 transition-colors duration-200 dark:border-zinc-800/80 dark:bg-[#09090B]/95">
      <div className="mx-auto flex h-12 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8 md:h-[60px] md:gap-8 short-landscape:h-10 short-landscape:px-5">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="font-display text-base font-semibold tracking-tight text-zinc-900 transition-opacity duration-150 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFB] dark:text-zinc-100 dark:focus-visible:ring-offset-[#09090B] whitespace-nowrap shrink-0 cursor-pointer md:text-lg short-landscape:text-sm"
        >
          Zakiatha
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 lg:gap-7 short-landscape:gap-5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFB] dark:focus-visible:ring-offset-[#09090B] whitespace-nowrap shrink-0 cursor-pointer short-landscape:py-1 short-landscape:text-xs ${
                  isActive
                    ? 'text-zinc-950 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-blue-600 dark:bg-blue-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (plus mobile menu trigger on narrow viewports) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelectPage('contact')}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFB] dark:focus-visible:ring-offset-[#09090B] whitespace-nowrap shrink-0 cursor-pointer short-landscape:px-3 short-landscape:py-1 short-landscape:text-xs"
          >
            Ajak Ngobrol
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="-mr-1.5 inline-flex h-11 w-11 items-center justify-center rounded-lg text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-zinc-300 dark:hover:bg-zinc-900 md:hidden cursor-pointer"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800">
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[calc(100dvh-48px)] overflow-y-auto border-t border-zinc-200 bg-[#FAFAFB] px-4 pb-4 pt-3 dark:border-zinc-800 dark:bg-[#09090B] md:hidden"
          >
            <nav
              aria-label="Navigasi seluler"
              className="grid grid-cols-1 gap-1 short-landscape:grid-cols-2"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPage(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[42px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-zinc-200/70 text-zinc-950 dark:bg-zinc-800/80 dark:text-zinc-50'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                        Aktif
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-3 flex items-center justify-between gap-2.5 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mode Terang</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mode Gelap</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSelectPage('contact')}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 cursor-pointer"
              >
                Ajak Ngobrol
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
