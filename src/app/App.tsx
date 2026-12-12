import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AmbientBackground } from '../components/Background/AmbientBackground';
import { BootSequence } from '../components/BootSequence/BootSequence';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { FileExplorer } from '../components/FileExplorer/FileExplorer';
import { Footer } from '../components/Footer/Footer';
import { Hero } from '../components/Hero/Hero';
import { ResumeModal } from '../components/Modals/ResumeModal';
import { ShortcutsModal } from '../components/Modals/ShortcutsModal';
import { Navbar } from '../components/Navbar/Navbar';
import { TerminalWindow } from '../components/Terminal/TerminalWindow';
import { PortfolioProvider, usePortfolio } from '../context/PortfolioContext';
import { PROJECTS_BY_SLUG } from '../data/projects';
import { AboutSection } from '../sections/About/AboutSection';
import { AchievementsSection } from '../sections/Achievements/AchievementsSection';
import { ContactSection } from '../sections/Contact/ContactSection';
import { ExperienceSection } from '../sections/Experience/ExperienceSection';
import { ProjectsSection } from '../sections/Projects/ProjectsSection';
import { SkillsSection } from '../sections/Skills/SkillsSection';
import type { ProjectSlug, SectionId } from '../types/portfolio';

const ProjectInspector = lazy(() =>
  import('../components/ProjectInspector/ProjectInspector').then((m) => ({
    default: m.ProjectInspector,
  })),
);

const RecruiterMode = lazy(() =>
  import('../components/RecruiterMode/RecruiterMode').then((m) => ({
    default: m.RecruiterMode,
  })),
);

const HomePage: React.FC = () => {
  const { interfaceMode, setActiveSection } = usePortfolio();

  // Keep active navbar indicator synced with scroll position on /
  useEffect(() => {
    if (interfaceMode !== 'hybrid' || typeof IntersectionObserver === 'undefined') return;
    const sectionIds: SectionId[] = [
      'home',
      'about',
      'skills',
      'projects',
      'experience',
      'achievements',
      'contact',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionId);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [interfaceMode, setActiveSection]);

  if (interfaceMode === 'recruiter') {
    return (
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto px-4 py-16 font-mono text-xs text-[#7E8CAD]">
            Loading Recruiter View...
          </div>
        }
      >
        <RecruiterMode />
      </Suspense>
    );
  }

  return (
    <main>
      <Hero />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <AchievementsSection />
      <ContactSection />
    </main>
  );
};

const ProjectRoutePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { interfaceMode } = usePortfolio();

  if (interfaceMode === 'recruiter') {
    return (
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto px-4 py-16 font-mono text-xs text-[#7E8CAD]">
            Loading Recruiter View...
          </div>
        }
      >
        <RecruiterMode />
      </Suspense>
    );
  }

  const validSlug = slug && slug in PROJECTS_BY_SLUG ? (slug as ProjectSlug) : null;
  if (!validSlug) {
    return <Navigate to="/" replace />;
  }

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 font-mono text-xs text-[#7E8CAD]">
          Loading Project Inspector...
        </div>
      }
    >
      <ProjectInspector slug={validSlug} />
    </Suspense>
  );
};

export const AppShell: React.FC = () => {
  const { interfaceMode } = usePortfolio();

  return (
    <div className="relative min-h-screen bg-[#0A0E1A] text-[#E6EDF7] flex flex-col">
      <AmbientBackground />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded focus:bg-[#7AA2F7] focus:text-[#0A0E1A] font-mono text-xs font-semibold"
      >
        Skip to content
      </a>

      <div className="relative z-10 flex-1 flex flex-col">
        <Navbar />

        <div id="main-content" className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects/:slug" element={<ProjectRoutePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        <Footer />
      </div>

      {interfaceMode === 'terminal' && <TerminalWindow variant="fullscreen" />}

      <BootSequence />
      <CommandPalette />
      <FileExplorer />
      <ResumeModal />
      <ShortcutsModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <PortfolioProvider>
        <AppShell />
      </PortfolioProvider>
    </BrowserRouter>
  );
};

export default App;
