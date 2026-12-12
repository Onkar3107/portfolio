import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AmbientBackground } from '../components/Background/AmbientBackground';
import { BootSequence } from '../components/BootSequence/BootSequence';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { FileExplorer } from '../components/FileExplorer/FileExplorer';
import { Footer } from '../components/Footer/Footer';
import { ResumeModal } from '../components/Modals/ResumeModal';
import { ShortcutsModal } from '../components/Modals/ShortcutsModal';
import { Navbar } from '../components/Navbar/Navbar';
import { TerminalWindow } from '../components/Terminal/TerminalWindow';
import { TilingWorkspace } from '../components/TilingWorkspace/TilingWorkspace';
import { PortfolioProvider, usePortfolio } from '../context/PortfolioContext';
import { PROJECTS_BY_SLUG } from '../data/projects';
import type { ProjectSlug } from '../types/portfolio';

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
  const { interfaceMode } = usePortfolio();

  if (interfaceMode === 'recruiter') {
    return (
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto px-4 py-16 font-mono text-xs text-[#8B98B8]">
            Loading Recruiter View...
          </div>
        }
      >
        <RecruiterMode />
      </Suspense>
    );
  }

  return <TilingWorkspace />;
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
