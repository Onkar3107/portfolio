import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Clock,
  Command,
  Download,
  FolderTree,
  Github,
  Keyboard,
  Linkedin,
  Menu,
  Terminal,
  X,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';
import type { SectionId } from '../../types/portfolio';

const WORKSPACES: { num: string; id: SectionId; label: string }[] = [
  { num: '1', id: 'home', label: 'home' },
  { num: '2', id: 'about', label: 'about' },
  { num: '3', id: 'skills', label: 'skills' },
  { num: '4', id: 'projects', label: 'projects' },
  { num: '5', id: 'experience', label: 'exp' },
  { num: '6', id: 'achievements', label: 'awards' },
  { num: '7', id: 'contact', label: 'contact' },
];

export const Navbar: React.FC = () => {
  const {
    activeSection,
    selectedProjectId,
    cwd,
    interfaceMode,
    terminalOpen,
    fileExplorerOpen,
    navigateToSection,
    toggleTerminal,
    setInterfaceMode,
    setCommandPaletteOpen,
    setFileExplorerOpen,
    setShortcutsHelpOpen,
    triggerResumeDownload,
  } = usePortfolio();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const handleNavClick = (id: SectionId) => {
    navigateToSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 pt-2.5 pb-1.5 bg-[#0A0E1A]/85 backdrop-blur-md border-b border-[#1A2338]">
      {/* Waybar-style Floating Module Bar */}
      <nav
        aria-label="Primary workspace navigation"
        className="max-w-[1440px] mx-auto flex items-center justify-between gap-2.5 font-mono text-xs"
      >
        {/* Left Module: Brand + Hyprland Workspace Pills */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1F2940] bg-[#101626] text-[#E6EDF7] hover:border-[#7AA2F7]/60 transition cursor-pointer shrink-0"
          >
            <span className="w-2 h-2 rounded-full bg-[#7AA2F7]" aria-hidden="true" />
            <span className="font-semibold">~/{PROFILE.handle}</span>
          </button>

          <ul className="hidden lg:flex items-center gap-1 px-1.5 py-1 rounded-md border border-[#1F2940] bg-[#101626]">
            {WORKSPACES.map((ws) => {
              const isActive =
                (selectedProjectId && ws.id === 'projects') ||
                (!selectedProjectId && activeSection === ws.id);
              return (
                <li key={ws.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(ws.id)}
                    className={`px-2.5 py-1 rounded text-[11.5px] transition cursor-pointer ${
                      isActive
                        ? 'bg-[#7AA2F7] text-[#0A0E1A] font-semibold'
                        : 'text-[#8B98B8] hover:text-[#E6EDF7] hover:bg-[#172036]'
                    }`}
                  >
                    {ws.num}:{ws.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Center Module: Waybar Status & Clock */}
        <div className="hidden xl:flex items-center gap-3 px-3 py-1.5 rounded-md border border-[#1F2940] bg-[#101626] text-[11px] text-[#8B98B8]">
          <span className="text-[#BB9AF7]">hyprland</span>
          <span className="text-[#2D3B5C]">|</span>
          <span>
            cwd: <span className="text-[#E6EDF7]">{cwd === '/' ? '~' : `~${cwd}`}</span>
          </span>
          {selectedProjectId && (
            <>
              <span className="text-[#2D3B5C]">|</span>
              <span className="text-[#7AA2F7]">win:{selectedProjectId}</span>
            </>
          )}
          <span className="text-[#2D3B5C]">|</span>
          <span className="inline-flex items-center gap-1 text-[#E6EDF7]">
            <Clock className="w-3 h-3 text-[#7AA2F7]" aria-hidden="true" />
            {clock}
          </span>
        </div>

        {/* Right Module: System Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFileExplorerOpen(!fileExplorerOpen)}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-[11.5px] transition cursor-pointer ${
              fileExplorerOpen
                ? 'border-[#BB9AF7] bg-[#BB9AF7]/15 text-[#BB9AF7]'
                : 'border-[#1F2940] bg-[#101626] text-[#8B98B8] hover:text-[#E6EDF7]'
            }`}
            aria-label="Toggle workspace file explorer"
          >
            <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden md:inline">files</span>
          </button>

          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#1F2940] bg-[#101626] text-[#8B98B8] hover:text-[#E6EDF7] hover:border-[#7AA2F7]/50 transition cursor-pointer"
            aria-label="Open command palette"
          >
            <Command className="w-3.5 h-3.5 text-[#7AA2F7]" aria-hidden="true" />
            <kbd className="text-[10px] text-[#9AA7C7]">Ctrl+K</kbd>
          </button>

          <button
            type="button"
            onClick={() => setShortcutsHelpOpen(true)}
            className="hidden xl:inline-flex p-1.5 rounded-md border border-[#1F2940] bg-[#101626] text-[#8B98B8] hover:text-[#E6EDF7] transition cursor-pointer"
            aria-label="Keyboard shortcuts help"
            title="Keyboard shortcuts"
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setInterfaceMode(interfaceMode === 'recruiter' ? 'hybrid' : 'recruiter')
            }
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11.5px] transition cursor-pointer ${
              interfaceMode === 'recruiter'
                ? 'border-[#BB9AF7] bg-[#BB9AF7]/15 text-[#BB9AF7]'
                : 'border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#E6EDF7] hover:border-[#7AA2F7]/50'
            }`}
            title="Switch to concise 10-second Recruiter View"
          >
            <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{interfaceMode === 'recruiter' ? 'Workspace' : 'Recruiter View'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (interfaceMode === 'terminal') {
                setInterfaceMode('hybrid');
              } else {
                toggleTerminal();
              }
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11.5px] transition cursor-pointer ${
              terminalOpen
                ? 'border-[#7AA2F7]/60 bg-[#101626] text-[#7AA2F7]'
                : 'border-[#1F2940] bg-[#101626] text-[#8B98B8] hover:text-[#E6EDF7]'
            }`}
            aria-label="Toggle terminal"
            title="Toggle terminal (Ctrl+`)"
          >
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden md:inline">zsh</span>
          </button>

          <button
            type="button"
            onClick={triggerResumeDownload}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#7AA2F7]/50 bg-[#7AA2F7]/15 text-[#E6EDF7] hover:bg-[#7AA2F7]/25 transition cursor-pointer text-[11.5px]"
          >
            <Download className="w-3.5 h-3.5 text-[#7AA2F7]" aria-hidden="true" />
            <span>Resume</span>
          </button>

          <a
            href={PROFILE.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Onkar Rane GitHub profile"
            className="hidden md:inline-flex p-1.5 rounded-md border border-[#1F2940] bg-[#101626] text-[#8B98B8] hover:text-[#7AA2F7] hover:border-[#7AA2F7]/50 transition"
          >
            <Github className="w-4 h-4" />
          </a>

          <a
            href={PROFILE.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Onkar Rane LinkedIn profile"
            className="hidden md:inline-flex p-1.5 rounded-md border border-[#1F2940] bg-[#101626] text-[#8B98B8] hover:text-[#7AA2F7] hover:border-[#7AA2F7]/50 transition"
          >
            <Linkedin className="w-4 h-4" />
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-md border border-[#1F2940] bg-[#101626] text-[#E6EDF7] hover:border-[#7AA2F7]/60 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 rounded-md border border-[#1F2940] bg-[#101626] p-3 space-y-3">
          <ul className="grid grid-cols-2 gap-1.5 font-mono text-xs">
            {WORKSPACES.map((ws) => {
              const isActive = activeSection === ws.id && !selectedProjectId;
              return (
                <li key={ws.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(ws.id)}
                    className={`w-full text-left px-3 py-2 rounded border transition cursor-pointer ${
                      isActive
                        ? 'border-[#7AA2F7] bg-[#7AA2F7]/15 text-[#7AA2F7]'
                        : 'border-[#1F2940] bg-[#0A0E1A] text-[#8B98B8] hover:text-[#E6EDF7]'
                    }`}
                  >
                    {ws.num}:{ws.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1F2940]">
            <button
              type="button"
              onClick={() => {
                setInterfaceMode(interfaceMode === 'recruiter' ? 'hybrid' : 'recruiter');
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border border-[#1F2940] bg-[#0A0E1A] text-[#E6EDF7]"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#BB9AF7]" />
              {interfaceMode === 'recruiter' ? 'Workspace' : 'Recruiter View'}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerResumeDownload();
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border border-[#7AA2F7]/50 bg-[#7AA2F7]/15 text-[#7AA2F7]"
            >
              <Download className="w-3.5 h-3.5" />
              Resume
            </button>
            <button
              type="button"
              onClick={() => {
                setCommandPaletteOpen(true);
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono border border-[#1F2940] text-[#8B98B8]"
            >
              <Command className="w-3.5 h-3.5" /> Palette
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
