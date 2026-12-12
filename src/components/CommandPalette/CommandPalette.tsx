import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Command, CornerDownLeft, FileCode2, Search, Terminal, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ACHIEVEMENTS } from '../../data/achievements';
import { PROFILE } from '../../data/profile';
import { PROJECTS } from '../../data/projects';
import { SKILL_GROUPS } from '../../data/skills';
import { COMMANDS } from '../../terminal/commandRegistry';

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  detail: string;
  keywords: string;
  onSelect: () => void;
}

export const CommandPalette: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    navigateToSection,
    selectProject,
    runCommand,
    setInterfaceMode,
    triggerResumeDownload,
  } = usePortfolio();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const closeAnd = (fn: () => void) => () => {
      setCommandPaletteOpen(false);
      fn();
    };

    const sectionItems: PaletteItem[] = [
      {
        id: 'sec-home',
        group: 'Sections',
        label: './home',
        detail: 'Hero & interactive terminal',
        keywords: 'home hero top',
        onSelect: closeAnd(() => navigateToSection('home')),
      },
      {
        id: 'sec-about',
        group: 'Sections',
        label: './about',
        detail: 'Education (WCE Sangli, 8.6 CGPA) & background',
        keywords: 'about education cgpa walchand',
        onSelect: closeAnd(() => navigateToSection('about')),
      },
      {
        id: 'sec-skills',
        group: 'Sections',
        label: './skills',
        detail: 'Languages, Backend, Databases, AI, DevOps',
        keywords: 'skills stack technologies',
        onSelect: closeAnd(() => navigateToSection('skills')),
      },
      {
        id: 'sec-projects',
        group: 'Sections',
        label: './projects',
        detail: 'VideoTube, OpenPulse, Intelligent Voice Agent',
        keywords: 'projects portfolio case studies',
        onSelect: closeAnd(() => navigateToSection('projects')),
      },
      {
        id: 'sec-experience',
        group: 'Sections',
        label: './experience',
        detail: 'Freelance Backend Developer — Vardaan CSR Portal',
        keywords: 'experience vardaan freelance zilla parishad',
        onSelect: closeAnd(() => navigateToSection('experience')),
      },
      {
        id: 'sec-achievements',
        group: 'Sections',
        label: './achievements',
        detail: 'Hackathon awards & internship recognition',
        keywords: 'achievements hackathon edunet acm gdsc',
        onSelect: closeAnd(() => navigateToSection('achievements')),
      },
      {
        id: 'sec-contact',
        group: 'Sections',
        label: './contact',
        detail: `${PROFILE.contact.email} · GitHub · LinkedIn`,
        keywords: 'contact email github linkedin hire',
        onSelect: closeAnd(() => navigateToSection('contact')),
      },
    ];

    const projectItems: PaletteItem[] = PROJECTS.map((p) => ({
      id: `proj-${p.slug}`,
      group: 'Projects',
      label: p.name,
      detail: p.tagline,
      keywords: `${p.slug} ${p.stack.join(' ')} ${p.shortDescription}`,
      onSelect: closeAnd(() => selectProject(p.slug)),
    }));

    const skillItems: PaletteItem[] = SKILL_GROUPS.map((g) => ({
      id: `skill-${g.id}`,
      group: 'Skills',
      label: g.label,
      detail: g.items.join(', '),
      keywords: `${g.label} ${g.items.join(' ')}`,
      onSelect: closeAnd(() => navigateToSection('skills')),
    }));

    const achievementItems: PaletteItem[] = ACHIEVEMENTS.map((a) => ({
      id: `ach-${a.id}`,
      group: 'Achievements',
      label: `${a.title} — ${a.event}`,
      detail: a.note,
      keywords: `${a.title} ${a.event}`,
      onSelect: closeAnd(() => navigateToSection('achievements')),
    }));

    const actionItems: PaletteItem[] = [
      {
        id: 'act-recruiter',
        group: 'Modes & Actions',
        label: 'Open Recruiter View',
        detail: '10-second executive summary & key metrics',
        keywords: 'recruiter summary hiring',
        onSelect: closeAnd(() => setInterfaceMode('recruiter')),
      },
      {
        id: 'act-resume',
        group: 'Modes & Actions',
        label: 'Download Resume',
        detail: 'Download or inspect resume asset configuration',
        keywords: 'resume cv pdf download',
        onSelect: closeAnd(() => triggerResumeDownload()),
      },
      {
        id: 'act-terminal',
        group: 'Modes & Actions',
        label: 'Expand Terminal Workspace',
        detail: 'Full-viewport zsh terminal explorer',
        keywords: 'terminal cli zsh shell',
        onSelect: closeAnd(() => setInterfaceMode('terminal')),
      },
    ];

    const commandItems: PaletteItem[] = COMMANDS.slice(0, 14).map((cmd) => ({
      id: `cmd-${cmd.name}`,
      group: 'Terminal Commands',
      label: cmd.usage,
      detail: cmd.summary,
      keywords: `${cmd.name} ${cmd.summary}`,
      onSelect: closeAnd(() => {
        if (!cmd.usage.includes('<')) {
          runCommand(cmd.name);
        }
      }),
    }));

    return [
      ...sectionItems,
      ...projectItems,
      ...actionItems,
      ...skillItems,
      ...achievementItems,
      ...commandItems,
    ];
  }, [
    navigateToSection,
    runCommand,
    selectProject,
    setCommandPaletteOpen,
    setInterfaceMode,
    triggerResumeDownload,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.detail.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 16);
  }, [items, query]);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandPaletteOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setCommandPaletteOpen(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-lg border border-[#2F3742] bg-[#12161B] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#252B32]">
          <Search className="w-4 h-4 text-[#54E6CC] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections, projects, skills, or commands..."
            aria-label="Search command palette"
            className="w-full bg-transparent font-mono text-sm text-[#ECEFF4] placeholder:text-[#657080] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label="Close command palette"
            className="p-1 rounded text-[#7F8A99] hover:text-[#ECEFF4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="custom-scrollbar max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center font-mono text-xs text-[#7F8A99]">
              No matching portfolio items or commands.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.onSelect}
                  className={`w-full text-left px-3 py-2 rounded flex items-center justify-between gap-3 transition cursor-pointer ${
                    active ? 'bg-[#1A212B] border border-[#54E6CC]/40' : 'border border-transparent'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2.5">
                    {item.group === 'Terminal Commands' ? (
                      <Terminal className="w-3.5 h-3.5 text-[#54E6CC] shrink-0" />
                    ) : item.group === 'Projects' ? (
                      <FileCode2 className="w-3.5 h-3.5 text-[#54E6CC] shrink-0" />
                    ) : (
                      <Command className="w-3.5 h-3.5 text-[#7F8A99] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="font-mono text-xs text-[#ECEFF4] truncate">{item.label}</div>
                      <div className="text-[11px] text-[#8B95A5] truncate">{item.detail}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10px] text-[#6C7685]">{item.group}</span>
                    {active && <CornerDownLeft className="w-3 h-3 text-[#54E6CC]" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
