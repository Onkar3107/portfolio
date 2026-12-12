import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PROFILE } from '../data/profile';
import { executeTerminalCommand } from '../terminal/commandRegistry';
import {
  createHistoryState,
  navigateHistoryDown,
  navigateHistoryUp,
  pushHistory,
  type CommandHistoryState,
} from '../terminal/history';
import type { TerminalEntry } from '../terminal/types';
import type { InterfaceMode, ProjectSlug, SectionId } from '../types/portfolio';

const PROJECT_ROUTE_PREFIX = '/projects/';
const VALID_SLUGS: ProjectSlug[] = ['videotube', 'openpulse', 'voice-agent'];
const BOOT_SESSION_KEY = 'onkar_portfolio_boot_seen';
const INTRO_COMMANDS = ['whoami', 'cat about.txt', 'cat help.txt'] as const;

function parseSlugFromPath(pathname: string): ProjectSlug | null {
  if (!pathname.startsWith(PROJECT_ROUTE_PREFIX)) return null;
  const slug = pathname.slice(PROJECT_ROUTE_PREFIX.length).replace(/\/+$/, '') as ProjectSlug;
  return VALID_SLUGS.includes(slug) ? slug : null;
}

function getInitialBootComplete(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  try {
    return window.sessionStorage.getItem(BOOT_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function buildIntroEntriesImmediate(): TerminalEntry[] {
  return INTRO_COMMANDS.map((cmd, idx) => {
    const res = executeTerminalCommand(cmd, { cwd: '/', history: [] });
    return {
      id: `intro-${idx}`,
      command: cmd,
      cwd: '/',
      blocks: res?.blocks ?? [],
      timestamp: 'init',
    };
  });
}

interface PortfolioContextValue {
  activeSection: SectionId;
  selectedProjectId: ProjectSlug | null;
  cwd: string;
  interfaceMode: InterfaceMode;
  terminalOpen: boolean;
  terminalExpanded: boolean;
  terminalMinimized: boolean;
  commandPaletteOpen: boolean;
  fileExplorerOpen: boolean;
  shortcutsHelpOpen: boolean;
  resumeModalOpen: boolean;
  bootComplete: boolean;
  terminalEntries: TerminalEntry[];
  typingCommand: string | null;
  introTypingActive: boolean;
  historyState: CommandHistoryState;
  setActiveSection: (section: SectionId) => void;
  navigateToSection: (section: SectionId) => void;
  selectProject: (slug: ProjectSlug | null, options?: { navigateRoute?: boolean }) => void;
  setInterfaceMode: (mode: InterfaceMode) => void;
  setTerminalOpen: (open: boolean) => void;
  toggleTerminal: () => void;
  setTerminalExpanded: (expanded: boolean) => void;
  setTerminalMinimized: (minimized: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setFileExplorerOpen: (open: boolean) => void;
  setShortcutsHelpOpen: (open: boolean) => void;
  setResumeModalOpen: (open: boolean) => void;
  triggerResumeDownload: () => void;
  skipBoot: () => void;
  skipIntroTyping: () => void;
  runCommand: (rawInput: string) => void;
  clearTerminal: () => void;
  historyUp: (currentInput: string) => string;
  historyDown: (currentInput: string) => string;
  setCwd: (cwd: string) => void;
  openExplorerTarget: (opts: { path: string; section?: SectionId; projectSlug?: ProjectSlug }) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectSlug | null>(() =>
    parseSlugFromPath(location.pathname),
  );
  const [cwd, setCwd] = useState<string>(() => {
    const slug = parseSlugFromPath(location.pathname);
    return slug ? `/projects/${slug}` : '/';
  });
  const [interfaceMode, setInterfaceMode] = useState<InterfaceMode>('hybrid');
  const [terminalOpen, setTerminalOpen] = useState<boolean>(true);
  const [terminalExpanded, setTerminalExpanded] = useState<boolean>(false);
  const [terminalMinimized, setTerminalMinimized] = useState<boolean>(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState<boolean>(false);
  const [fileExplorerOpen, setFileExplorerOpen] = useState<boolean>(false);
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState<boolean>(false);
  const [resumeModalOpen, setResumeModalOpen] = useState<boolean>(false);
  const [bootComplete, setBootComplete] = useState<boolean>(getInitialBootComplete);

  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>(() =>
    prefersReducedMotion ? buildIntroEntriesImmediate() : [],
  );
  const [typingCommand, setTypingCommand] = useState<string | null>(null);
  const [introTypingActive, setIntroTypingActive] = useState<boolean>(() => !prefersReducedMotion);
  const [historyState, setHistoryState] = useState<CommandHistoryState>(() => createHistoryState([]));

  const scrollTargetRef = useRef<SectionId | null>(null);
  const introCancelledRef = useRef<boolean>(false);

  const skipBoot = useCallback(() => {
    setBootComplete(true);
    try {
      window.sessionStorage.setItem(BOOT_SESSION_KEY, '1');
    } catch {
      // ignore storage failure in restricted environments
    }
  }, []);

  const skipIntroTyping = useCallback(() => {
    if (!introTypingActive) return;
    introCancelledRef.current = true;
    setTypingCommand(null);
    setIntroTypingActive(false);
    setTerminalEntries((prev) => (prev.length === 0 ? buildIntroEntriesImmediate() : prev));
  }, [introTypingActive]);

  // Sequential typing effect for whoami -> cat about.txt -> cat help.txt on initial load
  useEffect(() => {
    if (prefersReducedMotion || introCancelledRef.current) {
      setIntroTypingActive(false);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const runSequence = async () => {
      await wait(220);

      for (let i = 0; i < INTRO_COMMANDS.length; i += 1) {
        if (cancelled || introCancelledRef.current) return;
        const cmd = INTRO_COMMANDS[i];

        for (let c = 1; c <= cmd.length; c += 1) {
          if (cancelled || introCancelledRef.current) return;
          setTypingCommand(cmd.slice(0, c));
          await wait(34);
        }

        await wait(200);
        if (cancelled || introCancelledRef.current) return;

        const res = executeTerminalCommand(cmd, { cwd: '/', history: [] });
        setTypingCommand(null);
        setTerminalEntries((prev) => [
          ...prev,
          {
            id: `intro-${i}-${Date.now()}`,
            command: cmd,
            cwd: '/',
            blocks: res?.blocks ?? [],
            timestamp: 'init',
          },
        ]);

        if (i < INTRO_COMMANDS.length - 1) {
          await wait(240);
        }
      }

      if (!cancelled && !introCancelledRef.current) {
        setIntroTypingActive(false);
      }
    };

    void runSequence();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [prefersReducedMotion]);

  // Auto-finish brief boot sequence (~1.3s)
  useEffect(() => {
    if (bootComplete) return;
    const timer = window.setTimeout(() => {
      skipBoot();
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [bootComplete, skipBoot]);

  // Keep selectedProjectId & cwd synchronized with browser URL changes (including back/forward)
  useEffect(() => {
    const slug = parseSlugFromPath(location.pathname);
    setSelectedProjectId(slug);
    if (slug) {
      setCwd(`/projects/${slug}`);
      setActiveSection('projects');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (location.pathname === '/') {
      const hashSection = location.hash.replace('#', '') as SectionId;
      if (hashSection) {
        setActiveSection(hashSection);
        const el = document.getElementById(hashSection);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      } else if (scrollTargetRef.current) {
        const target = scrollTargetRef.current;
        scrollTargetRef.current = null;
        const el = document.getElementById(target);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.pathname, location.hash]);

  const navigateToSection = useCallback(
    (section: SectionId) => {
      setActiveSection(section);
      setSelectedProjectId(null);
      if (interfaceMode === 'terminal') {
        setInterfaceMode('hybrid');
      }

      if (location.pathname !== '/') {
        scrollTargetRef.current = section;
        navigate(`/#${section}`);
        return;
      }

      if (section === 'home') {
        navigate('/#home', { replace: false });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate(`/#${section}`, { replace: false });
        const el = document.getElementById(section);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [interfaceMode, location.pathname, navigate],
  );

  const selectProject = useCallback(
    (slug: ProjectSlug | null, options?: { navigateRoute?: boolean }) => {
      setSelectedProjectId(slug);
      if (slug) {
        setCwd(`/projects/${slug}`);
        setActiveSection('projects');
        if (options?.navigateRoute !== false) {
          navigate(`/projects/${slug}`);
        }
      } else {
        setCwd('/');
        if (options?.navigateRoute !== false && location.pathname.startsWith(PROJECT_ROUTE_PREFIX)) {
          navigate('/#projects');
        }
      }
    },
    [location.pathname, navigate],
  );

  const triggerResumeDownload = useCallback(() => {
    if (PROFILE.resume.assetPath) {
      const anchor = document.createElement('a');
      anchor.href = PROFILE.resume.assetPath;
      anchor.download = PROFILE.resume.suggestedFilename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      return;
    }
    setResumeModalOpen(true);
  }, []);

  const clearTerminal = useCallback(() => {
    introCancelledRef.current = true;
    setTypingCommand(null);
    setIntroTypingActive(false);
    setTerminalEntries([]);
  }, []);

  const toggleTerminal = useCallback(() => {
    setTerminalOpen((prev) => {
      const next = !prev;
      if (next) setTerminalMinimized(false);
      return next;
    });
  }, []);

  const runCommand = useCallback(
    (rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      if (introTypingActive) {
        introCancelledRef.current = true;
        setTypingCommand(null);
        setIntroTypingActive(false);
      }

      const nextHistory = pushHistory(historyState, trimmed);
      setHistoryState(nextHistory);

      const result = executeTerminalCommand(trimmed, {
        cwd,
        history: nextHistory.items,
      });

      if (!result) return;

      if (result.sideEffect?.clearTerminal) {
        setTerminalEntries([]);
        return;
      }

      const entry: TerminalEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        command: trimmed,
        cwd,
        blocks: result.blocks,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setTerminalEntries((prev) => [...prev, entry]);

      const fx = result.sideEffect;
      if (!fx) return;

      if (fx.setCwd !== undefined) {
        setCwd(fx.setCwd);
      }
      if (fx.setMode) {
        setInterfaceMode(fx.setMode);
        if (fx.setMode === 'terminal') {
          setTerminalOpen(true);
          setTerminalMinimized(false);
          setTerminalExpanded(true);
        } else {
          setTerminalExpanded(false);
        }
      }
      if (fx.selectProject !== undefined) {
        if (fx.selectProject) {
          selectProject(fx.selectProject, { navigateRoute: true });
        } else {
          setSelectedProjectId(null);
          if (fx.navigateRoute === '/') {
            navigate('/');
          }
        }
      } else if (fx.navigateSection) {
        navigateToSection(fx.navigateSection);
      }

      if (fx.openResume) {
        triggerResumeDownload();
      }
      if (fx.openExternal) {
        window.open(fx.openExternal, '_blank', 'noopener,noreferrer');
      }
    },
    [cwd, historyState, introTypingActive, navigate, navigateToSection, selectProject, triggerResumeDownload],
  );

  const historyUp = useCallback(
    (currentInput: string) => {
      const res = navigateHistoryUp(historyState, currentInput);
      setHistoryState(res.state);
      return res.value;
    },
    [historyState],
  );

  const historyDown = useCallback(
    (currentInput: string) => {
      const res = navigateHistoryDown(historyState, currentInput);
      setHistoryState(res.state);
      return res.value;
    },
    [historyState],
  );

  const openExplorerTarget = useCallback(
    (opts: { path: string; section?: SectionId; projectSlug?: ProjectSlug }) => {
      if (opts.projectSlug) {
        selectProject(opts.projectSlug, { navigateRoute: true });
        return;
      }
      if (opts.section) {
        navigateToSection(opts.section);
      }
      if (opts.path.endsWith('.md') || opts.path.endsWith('.json') || opts.path.endsWith('.txt')) {
        const cleanPath = opts.path.startsWith('/') ? opts.path.slice(1) : opts.path;
        runCommand(`cat ${cleanPath}`);
      }
    },
    [navigateToSection, runCommand, selectProject],
  );

  // Global keyboard shortcuts: Ctrl+K (Command Palette), Ctrl+` (Toggle Terminal), Escape (Close overlays)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        toggleTerminal();
        return;
      }
      if (e.key === 'Escape') {
        if (commandPaletteOpen) setCommandPaletteOpen(false);
        else if (shortcutsHelpOpen) setShortcutsHelpOpen(false);
        else if (resumeModalOpen) setResumeModalOpen(false);
        else if (fileExplorerOpen) setFileExplorerOpen(false);
        else if (terminalExpanded) setTerminalExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    commandPaletteOpen,
    fileExplorerOpen,
    resumeModalOpen,
    shortcutsHelpOpen,
    terminalExpanded,
    toggleTerminal,
  ]);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      activeSection,
      selectedProjectId,
      cwd,
      interfaceMode,
      terminalOpen,
      terminalExpanded,
      terminalMinimized,
      commandPaletteOpen,
      fileExplorerOpen,
      shortcutsHelpOpen,
      resumeModalOpen,
      bootComplete,
      terminalEntries,
      typingCommand,
      introTypingActive,
      historyState,
      setActiveSection,
      navigateToSection,
      selectProject,
      setInterfaceMode,
      setTerminalOpen,
      toggleTerminal,
      setTerminalExpanded,
      setTerminalMinimized,
      setCommandPaletteOpen,
      setFileExplorerOpen,
      setShortcutsHelpOpen,
      setResumeModalOpen,
      triggerResumeDownload,
      skipBoot,
      skipIntroTyping,
      runCommand,
      clearTerminal,
      historyUp,
      historyDown,
      setCwd,
      openExplorerTarget,
    }),
    [
      activeSection,
      selectedProjectId,
      cwd,
      interfaceMode,
      terminalOpen,
      terminalExpanded,
      terminalMinimized,
      commandPaletteOpen,
      fileExplorerOpen,
      shortcutsHelpOpen,
      resumeModalOpen,
      bootComplete,
      terminalEntries,
      typingCommand,
      introTypingActive,
      historyState,
      navigateToSection,
      selectProject,
      toggleTerminal,
      triggerResumeDownload,
      skipBoot,
      skipIntroTyping,
      runCommand,
      clearTerminal,
      historyUp,
      historyDown,
      openExplorerTarget,
    ],
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
