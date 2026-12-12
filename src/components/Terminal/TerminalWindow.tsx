import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Terminal as TerminalIcon, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';
import { autocompleteInput } from '../../terminal/autocomplete';
import { cwdToDisplay } from '../../terminal/virtualFs';
import { TerminalOutput } from './TerminalOutput';

interface TerminalWindowProps {
  variant?: 'embedded' | 'fullscreen' | 'compact' | 'tiled';
}

export const TerminalWindow: React.FC<TerminalWindowProps> = ({ variant = 'embedded' }) => {
  const {
    cwd,
    terminalEntries,
    typingCommand,
    introTypingActive,
    interfaceMode,
    terminalOpen,
    terminalExpanded,
    terminalMinimized,
    commandPaletteOpen,
    fileExplorerOpen,
    shortcutsHelpOpen,
    resumeModalOpen,
    runCommand,
    clearTerminal,
    skipIntroTyping,
    historyUp,
    historyDown,
    setTerminalExpanded,
    setTerminalMinimized,
    setTerminalOpen,
    setInterfaceMode,
    triggerResumeDownload,
  } = usePortfolio();

  const [input, setInput] = useState('');
  const [tabSuggestions, setTabSuggestions] = useState<string[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const promptPath = cwdToDisplay(cwd);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [terminalEntries, typingCommand, tabSuggestions]);

  const anyModalOpen =
    commandPaletteOpen || fileExplorerOpen || shortcutsHelpOpen || resumeModalOpen;

  const isEditingOtherField = () => {
    const active = document.activeElement as HTMLElement | null;
    if (!active) return false;
    if (active === inputRef.current) return false;
    const tag = active.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable;
  };

  // Focus terminal prompt automatically once the intro typing finishes (without scrolling the page)
  useEffect(() => {
    if (introTypingActive || typingCommand !== null) return;
    if (!terminalOpen || terminalMinimized || anyModalOpen || interfaceMode === 'recruiter') return;
    if (interfaceMode === 'terminal' && variant !== 'fullscreen') return;
    if (isEditingOtherField()) return;

    inputRef.current?.focus({ preventScroll: true });
  }, [
    anyModalOpen,
    interfaceMode,
    introTypingActive,
    terminalMinimized,
    terminalOpen,
    typingCommand,
    variant,
  ]);

  // Allow direct typing into the terminal when no other input/modal is focused
  useEffect(() => {
    if (!terminalOpen || terminalMinimized || anyModalOpen || interfaceMode === 'recruiter') {
      return;
    }
    if (interfaceMode === 'terminal' && variant !== 'fullscreen') {
      return;
    }

    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.key.length !== 1 || e.key === ' ') return;

      const active = document.activeElement as HTMLElement | null;
      if (active === inputRef.current) return;
      if (active) {
        const tag = active.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable) {
          return;
        }
      }

      e.preventDefault();
      if (introTypingActive) {
        skipIntroTyping();
      }
      setTabSuggestions([]);
      setInput((prev) => prev + e.key);
      window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [
    anyModalOpen,
    interfaceMode,
    introTypingActive,
    skipIntroTyping,
    terminalMinimized,
    terminalOpen,
    variant,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTabSuggestions([]);
    if (!input.trim()) return;
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const res = autocompleteInput(input, cwd);
      setInput(res.completed);
      setTabSuggestions(res.suggestions.length > 1 ? res.suggestions : []);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setTabSuggestions([]);
      setInput(historyUp(input));
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setTabSuggestions([]);
      setInput(historyDown(input));
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      clearTerminal();
      setTabSuggestions([]);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      setInput('');
      setTabSuggestions([]);
    }
  };

  const focusInput = () => {
    if (introTypingActive) {
      skipIntroTyping();
    }
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const isFullscreen = variant === 'fullscreen' || terminalExpanded;

  const containerClasses = isFullscreen
    ? 'fixed inset-3 sm:inset-6 z-50 flex flex-col rounded-lg border border-[#2D3540] bg-[#101419]/98 shadow-2xl'
    : 'flex flex-col rounded-lg border border-[#1F2940] bg-[#101626] shadow-[0_20px_50px_rgba(0,0,0,0.55)]';

  return (
    <section
      aria-label="Interactive developer terminal"
      className={containerClasses}
      onClick={focusInput}
    >
      {/* Window Chrome */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#1F2940] bg-[#131B2E] rounded-t-lg select-none">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (variant === 'fullscreen') {
                setInterfaceMode('hybrid');
              } else {
                setTerminalOpen(false);
              }
            }}
            aria-label="Close terminal"
            className="w-3 h-3 rounded-full bg-[#FF5F56] hover:brightness-110 transition cursor-pointer"
            title="Close terminal"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setTerminalMinimized(!terminalMinimized);
            }}
            aria-label={terminalMinimized ? 'Restore terminal' : 'Minimize terminal'}
            className="w-3 h-3 rounded-full bg-[#FFBD2E] hover:brightness-110 transition cursor-pointer"
            title={terminalMinimized ? 'Restore' : 'Minimize'}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (variant === 'fullscreen') {
                setInterfaceMode('hybrid');
              } else {
                setTerminalExpanded(!terminalExpanded);
              }
            }}
            aria-label={isFullscreen ? 'Exit fullscreen terminal' : 'Expand terminal'}
            className="w-3 h-3 rounded-full bg-[#27C93F] hover:brightness-110 transition cursor-pointer"
            title={isFullscreen ? 'Restore size' : 'Expand'}
          />
        </div>

        <div className="flex items-center gap-1.5 text-[11.5px] font-mono text-[#7E8CAD] truncate">
          <TerminalIcon className="w-3.5 h-3.5 text-[#7AA2F7] shrink-0" aria-hidden="true" />
          <span className="truncate">
            {PROFILE.terminalHost} — zsh ({promptPath})
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              clearTerminal();
              window.setTimeout(() => inputRef.current?.focus(), 0);
            }}
            aria-label="Clear terminal output"
            title="Clear terminal (Ctrl+L)"
            className="p-1 rounded text-[#7E8CAD] hover:text-[#E6EDF7] hover:bg-[#1E242C] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (variant === 'fullscreen') {
                setInterfaceMode('hybrid');
              } else {
                setTerminalExpanded(!terminalExpanded);
              }
            }}
            aria-label={isFullscreen ? 'Shrink terminal' : 'Expand terminal'}
            title={isFullscreen ? 'Restore' : 'Expand'}
            className="p-1 rounded text-[#7E8CAD] hover:text-[#E6EDF7] hover:bg-[#1E242C] transition cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          {isFullscreen && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setTerminalExpanded(false);
                setInterfaceMode('hybrid');
              }}
              aria-label="Exit expanded terminal"
              className="p-1 rounded text-[#7E8CAD] hover:text-[#E6EDF7] hover:bg-[#1E242C] transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Real Linux Terminal Flow (Output + Inline Prompt starting at the top) */}
      {!terminalMinimized && (
        <div
          ref={scrollContainerRef}
          className={`custom-scrollbar overflow-y-auto px-4 py-3.5 space-y-2.5 font-mono cursor-text rounded-b-lg ${
            isFullscreen
              ? 'flex-1'
              : variant === 'tiled'
                ? 'h-[360px] lg:h-[calc(100vh-145px)] lg:min-h-[420px] lg:max-h-[680px]'
                : variant === 'compact'
                  ? 'h-72'
                  : 'h-[340px] sm:h-[370px]'
          }`}
        >
          {/* Executed Entries */}
          {terminalEntries.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <div className="flex items-center gap-2 text-[12.5px]">
                <span className="text-[#7AA2F7] font-semibold">
                  {entry.cwd === '/' ? '~' : `~${entry.cwd}`} $
                </span>
                <span className="text-[#E6EDF7]">{entry.command}</span>
              </div>
              <div className="pl-2">
                <TerminalOutput
                  blocks={entry.blocks}
                  onQuickCommand={(cmd) => {
                    runCommand(cmd);
                    window.setTimeout(() => inputRef.current?.focus(), 0);
                  }}
                  onResumeClick={triggerResumeDownload}
                />
              </div>
            </div>
          ))}

          {/* Auto-typing Prompt OR Live Interactive Inline Prompt */}
          {typingCommand !== null ? (
            <div className="flex items-center gap-2 text-[12.5px]">
              <span className="text-[#7AA2F7] font-semibold shrink-0">{promptPath} $</span>
              <span className="text-[#E6EDF7]">{typingCommand}</span>
              <span
                aria-hidden="true"
                className="terminal-cursor inline-block w-2 h-4 bg-[#7AA2F7]/85"
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <span className="font-mono text-[12.5px] text-[#7AA2F7] font-semibold shrink-0">
                {promptPath} $
              </span>
              <div className="relative flex-1 flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (tabSuggestions.length > 0) setTabSuggestions([]);
                  }}
                  onKeyDown={handleKeyDown}
                  aria-label="Terminal command input"
                  placeholder=""
                  spellCheck={false}
                  autoCapitalize="none"
                  autoComplete="off"
                  autoCorrect="off"
                  className="w-full bg-transparent font-mono text-[12.5px] text-[#E6EDF7] focus:outline-none caret-[#7AA2F7]"
                />
                {!input && (
                  <span
                    aria-hidden="true"
                    className="terminal-cursor pointer-events-none absolute left-0 inline-block w-2 h-4 bg-[#7AA2F7]/80"
                  />
                )}
              </div>
            </form>
          )}

          {tabSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1 text-[11.5px]">
              {tabSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const parts = input.trimStart().split(/\s+/);
                    const next =
                      parts.length <= 1 && !/\s$/.test(input)
                        ? `${s} `
                        : `${parts.slice(0, -1).join(' ')} ${s}`;
                    setInput(next);
                    setTabSuggestions([]);
                    window.setTimeout(() => inputRef.current?.focus(), 0);
                  }}
                  className="px-1.5 py-0.5 rounded bg-[#1B2129] text-[#7AA2F7] border border-[#273452] hover:border-[#7AA2F7]/50 cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
