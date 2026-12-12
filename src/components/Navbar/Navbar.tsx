import React, { useState } from 'react';
import {
  Briefcase,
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

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'home', label: './home' },
  { id: 'about', label: './about' },
  { id: 'skills', label: './skills' },
  { id: 'projects', label: './projects' },
  { id: 'experience', label: './experience' },
  { id: 'achievements', label: './achievements' },
  { id: 'contact', label: './contact' },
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

  const handleNavClick = (id: SectionId) => {
    navigateToSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1F2940] bg-[#0A0E1A]/92 backdrop-blur-sm">
      {/* Compact Linux Workspace Status Bar */}
      <div className="border-b border-[#191E24] bg-[#080C17] px-4 py-1 text-[11px] font-mono text-[#7E8CAD] flex items-center justify-between gap-3 overflow-x-auto">
        <div className="flex items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[#7AA2F7]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7AA2F7]" aria-hidden="true" />
            ws:{interfaceMode}
          </span>
          <span className="hidden sm:inline text-[#3D4652]">|</span>
          <span className="hidden sm:inline">
            cwd: <span className="text-[#D5DEF0]">{cwd === '/' ? '~' : `~${cwd}`}</span>
          </span>
          {selectedProjectId && (
            <>
              <span className="text-[#3D4652]">|</span>
              <span className="text-[#7AA2F7]">inspector:{selectedProjectId}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFileExplorerOpen(!fileExplorerOpen)}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded transition cursor-pointer ${
              fileExplorerOpen
                ? 'bg-[#7AA2F7]/15 text-[#7AA2F7]'
                : 'hover:text-[#E6EDF7]'
            }`}
            aria-label="Toggle workspace file explorer"
          >
            <FolderTree className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline">files</span>
          </button>
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[#E6EDF7] transition cursor-pointer"
            aria-label="Open command palette"
          >
            <Command className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline">palette</span>
            <kbd className="text-[10px] px-1 rounded bg-[#151D33] border border-[#1F2940] text-[#9AA7C7]">
              Ctrl+K
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => setShortcutsHelpOpen(true)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[#E6EDF7] transition cursor-pointer"
            aria-label="Keyboard shortcuts help"
          >
            <Keyboard className="w-3 h-3" aria-hidden="true" />
            <span className="hidden md:inline">shortcuts</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Row */}
      <nav
        aria-label="Primary navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4"
      >
        {/* Left Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-mono text-sm sm:text-base font-semibold tracking-tight text-[#E6EDF7] hover:text-[#7AA2F7] transition-colors shrink-0 cursor-pointer"
        >
          <span className="text-[#7AA2F7]">~</span>/{PROFILE.handle}
        </button>

        {/* Center Terminal-Path Links (Desktop) */}
        <ul className="hidden lg:flex items-center gap-5 font-mono text-[13px]">
          {NAV_ITEMS.map((item) => {
            const isActive =
              (selectedProjectId && item.id === 'projects') ||
              (!selectedProjectId && activeSection === item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-1.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#7AA2F7] font-medium'
                      : 'text-[#8B95A5] hover:text-[#E6EDF7]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#7AA2F7] rounded-full"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setInterfaceMode(interfaceMode === 'recruiter' ? 'hybrid' : 'recruiter')
            }
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono border transition cursor-pointer ${
              interfaceMode === 'recruiter'
                ? 'border-[#7AA2F7] bg-[#7AA2F7]/15 text-[#7AA2F7]'
                : 'border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#E6EDF7] hover:border-[#323A44]'
            }`}
            title="Switch to concise 10-second Recruiter View"
          >
            <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{interfaceMode === 'recruiter' ? 'Full Site' : 'Recruiter View'}</span>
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
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono border transition cursor-pointer ${
              terminalOpen
                ? 'border-[#7AA2F7]/50 bg-[#101626] text-[#7AA2F7]'
                : 'border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#E6EDF7]'
            }`}
            aria-label="Toggle terminal"
            title="Toggle terminal (Ctrl+`)"
          >
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Terminal</span>
          </button>

          <button
            type="button"
            onClick={triggerResumeDownload}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono border border-[#1F2940] bg-[#101626] text-[#E6EDF7] hover:border-[#7AA2F7]/50 hover:text-[#7AA2F7] transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Resume</span>
          </button>

          <a
            href={PROFILE.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Onkar Rane GitHub profile"
            className="hidden md:inline-flex p-1.5 rounded border border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#7AA2F7] hover:border-[#7AA2F7]/45 transition"
          >
            <Github className="w-4 h-4" />
          </a>

          <a
            href={PROFILE.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Onkar Rane LinkedIn profile"
            className="hidden md:inline-flex p-1.5 rounded border border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#7AA2F7] hover:border-[#7AA2F7]/45 transition"
          >
            <Linkedin className="w-4 h-4" />
          </a>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded border border-[#1F2940] bg-[#101626] text-[#E6EDF7] hover:border-[#7AA2F7]/50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#1F2940] bg-[#0C1222] px-4 py-3 space-y-3">
          <ul className="grid grid-cols-2 gap-2 font-mono text-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id && !selectedProjectId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full text-left px-3 py-2 rounded border transition cursor-pointer ${
                      isActive
                        ? 'border-[#7AA2F7]/60 bg-[#7AA2F7]/10 text-[#7AA2F7]'
                        : 'border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#E6EDF7]'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#1F2940]">
            <button
              type="button"
              onClick={() => {
                setInterfaceMode(interfaceMode === 'recruiter' ? 'hybrid' : 'recruiter');
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border border-[#1F2940] bg-[#101626] text-[#E6EDF7]"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#7AA2F7]" />
              {interfaceMode === 'recruiter' ? 'Full Site' : 'Recruiter View'}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerResumeDownload();
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border border-[#7AA2F7]/45 bg-[#7AA2F7]/10 text-[#7AA2F7]"
            >
              <Download className="w-3.5 h-3.5" />
              Resume
            </button>
            <a
              href={PROFILE.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono border border-[#1F2940] text-[#9AA7C7]"
            >
              <Github className="w-3.5 h-3.5" /> GitHub
            </a>
            <a
              href={PROFILE.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono border border-[#1F2940] text-[#9AA7C7]"
            >
              <Linkedin className="w-3.5 h-3.5" /> LinkedIn
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
