import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { PageId, ProjectItem } from './data/portfolioData';
import {
  ThemeMode,
  resolveInitialTheme,
  toggleThemeValue,
} from './utils/portfolioLogic';
import { Navbar } from './components/Navbar';
import { Portfolio3DStage } from './components/Portfolio3DStage';
import { ProjectsView } from './components/ProjectsView';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { ProjectModal } from './components/ProjectModal';
import { Footer } from './components/Footer';

const THEME_STORAGE_KEY = 'zakiatha-portfolio-theme';

function readSavedTheme(): ThemeMode {
  try {
    return resolveInitialTheme(
      localStorage.getItem(THEME_STORAGE_KEY) ?? localStorage.getItem('raka-portfolio-theme')
    );
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [theme, setTheme] = useState<ThemeMode>(() => readSavedTheme());
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [contactDraftTopic, setContactDraftTopic] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => toggleThemeValue(prev));
  };

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDiscussProject = (projectTitle: string) => {
    setContactDraftTopic(projectTitle);
    handleNavigate('contact');
  };

  const is3DStageActive = activePage === 'home';

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#FAFAFB] text-zinc-900 transition-colors duration-200 dark:bg-[#09090B] dark:text-zinc-100">
        <Navbar
          activePage={activePage}
          onNavigate={handleNavigate}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {/* Editorial Utility Strip (keeps Top Bar strictly 3-zone while providing 1-click theme switching) */}
        <div className="border-b border-zinc-200/70 bg-[#FAFAFB] dark:border-zinc-800/60 dark:bg-[#09090B]">
          <div className="mx-auto flex h-9 max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-8 md:h-10 short-landscape:h-7 short-landscape:px-5">
            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
              <span className="sm:hidden">Yogyakarta · Terbuka untuk proyek & kolaborasi</span>
              <span className="hidden sm:inline">
                Yogyakarta, Indonesia · Terbuka untuk proyek web, kolaborasi & ngobrol santai
              </span>
            </p>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                theme === 'dark' ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'
              }
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors duration-150 hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer sm:gap-1.5 sm:px-2 sm:py-1 sm:text-xs"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sm:hidden">Terang</span>
                  <span className="hidden sm:inline">Mode Terang</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sm:hidden">Gelap</span>
                  <span className="hidden sm:inline">Mode Gelap</span>
                </>
              )}
            </button>
          </div>
        </div>

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: is3DStageActive ? 0 : 6 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
              }}
              exit={{
                opacity: 0,
                y: is3DStageActive ? 0 : -4,
                transition: { duration: 0.1, ease: 'easeOut' },
              }}
            >
              {activePage === 'home' && (
                <Portfolio3DStage
                  theme={theme}
                  onNavigate={handleNavigate}
                  onSelectProject={setSelectedProject}
                />
              )}
              {activePage === 'projects' && (
                <ProjectsView onSelectProject={setSelectedProject} />
              )}
              {activePage === 'about' && (
                <AboutView onNavigate={handleNavigate} />
              )}
              {activePage === 'contact' && (
                <ContactView
                  draftTopic={contactDraftTopic}
                  onClearDraftTopic={() => setContactDraftTopic(null)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {!is3DStageActive && <Footer onNavigate={handleNavigate} />}

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onDiscussProject={handleDiscussProject}
        />
      </div>
    </MotionConfig>
  );
}
