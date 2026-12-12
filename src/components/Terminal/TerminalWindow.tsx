import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Terminal as TerminalIcon, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';
import { autocompleteInput } from '../../terminal/autocomplete';
import { cwdToDisplay } from '../../terminal/virtualFs';
import { TerminalOutput } from './TerminalOutput';

const SUGGESTION_CHIPS = [
  'ls -la',
  'tree',
  'cat projects/videotube.md',
  'grep -i redis',
  'xdg-open projects/openpulse',
  'sudo hire onkar',
];

interface TerminalWindowProps {
  variant?: 'embedded' | 'fullscreen' | 'compact';
}

export const TerminalWindow: React.FC<TerminalWindowProps> = ({ variant = 'embedded' }) => {
  const {
    cwd,
    terminalEntries,
    terminalExpanded,
    terminalMinimized,
    runCommand,
    clearTerminal,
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
  }, [terminalEntries, tabSuggestions]);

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
    inputRef.current?.focus();
  };

  const isFullscreen = variant === 'fullscreen' || terminalExpanded;

  const containerClasses = isFullscreen
    ? 'fixed inset-3 sm:inset-6 z-50 flex flex-col rounded-lg border border-[#2D3540] bg-[#101419]/98 shadow-2xl'
    : 'flex flex-col rounded-lg border border-[#252B32] bg-[#12161B] shadow-[0_20px_50px_rgba(0,0,0,0.55)]';

  return (
    <section
      aria-label="Interactive developer terminal"
      className={containerClasses}
      onClick={focusInput}
    >
      {/* Window Chrome */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#252B32] bg-[#151A20] rounded-t-lg select-none">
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

        <div className="flex items-center gap-1.5 text-[11.5px] font-mono text-[#7F8A99] truncate">
          <TerminalIcon className="w-3.5 h-3.5 text-[#54E6CC] shrink-0" aria-hidden="true" />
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
              focusInput();
            }}
            aria-label="Clear terminal output"
            title="Clear terminal (Ctrl+L)"
            className="p-1 rounded text-[#7F8A99] hover:text-[#ECEFF4] hover:bg-[#1E242C] transition cursor-pointer"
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
            className="p-1 rounded text-[#7F8A99] hover:text-[#ECEFF4] hover:bg-[#1E242C] transition cursor-pointer"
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
              className="p-1 rounded text-[#7F8A99] hover:text-[#ECEFF4] hover:bg-[#1E242C] transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Terminal Body */}
      {!terminalMinimized && (
        <>
          <div
            ref={scrollContainerRef}
            className={`custom-scrollbar overflow-y-auto px-4 py-3 space-y-3.5 font-mono ${
              isFullscreen
                ? 'flex-1'
                : variant === 'compact'
                  ? 'h-64'
                  : 'h-[310px] sm:h-[340px]'
            }`}
          >
            {terminalEntries.length === 0 && (
              <p className="text-[12px] text-[#7F8A99]">
                Terminal cleared. Type <span className="text-[#54E6CC]">help</span> or click a
                command below.
              </p>
            )}

            {terminalEntries.map((entry) => (
              <div key={entry.id} className="space-y-1.5">
                <div className="flex items-center gap-2 text-[12px]">
                  <span className="text-[#54E6CC] font-semibold">
                    {entry.cwd === '/' ? '~' : `~${entry.cwd}`} $
                  </span>
                  <span className="text-[#ECEFF4]">{entry.command}</span>
                </div>
                <div className="pl-2 border-l border-[#252B32]">
                  <TerminalOutput
                    blocks={entry.blocks}
                    onQuickCommand={(cmd) => {
                      runCommand(cmd);
                      focusInput();
                    }}
                    onResumeClick={triggerResumeDownload}
                  />
                </div>
              </div>
            ))}

            {tabSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1 text-[11.5px]">
                <span className="text-[#7F8A99]">completions:</span>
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
                      focusInput();
                    }}
                    className="px-1.5 py-0.5 rounded bg-[#1B2129] text-[#54E6CC] border border-[#2B333D] hover:border-[#54E6CC]/50 cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Prompt Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-4 py-2.5 border-t border-[#1E242C] bg-[#0E1216]"
          >
            <span className="font-mono text-[12.5px] text-[#54E6CC] font-semibold shrink-0">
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
                placeholder="type a command.. (try 'help')"
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                className="w-full bg-transparent font-mono text-[12.5px] text-[#ECEFF4] placeholder:text-[#657080] focus:outline-none caret-[#54E6CC]"
              />
              {!input && (
                <span
                  aria-hidden="true"
                  className="terminal-cursor pointer-events-none ml-1 inline-block w-2 h-4 bg-[#54E6CC]/80"
                />
              )}
            </div>
          </form>

          {/* Clickable Quick Command Chips */}
          <div className="flex flex-wrap items-center gap-1.5 px-3.5 py-2 border-t border-[#1D222A] bg-[#11151B] rounded-b-lg">
            <span className="text-[10.5px] font-mono text-[#6C7685] mr-1">try:</span>
            {SUGGESTION_CHIPS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  runCommand(cmd);
                  focusInput();
                }}
                className="font-mono text-[11px] px-2 py-0.5 rounded border border-[#252B32] bg-[#161B22] text-[#98A2B3] hover:text-[#54E6CC] hover:border-[#54E6CC]/45 transition-colors cursor-pointer"
              >
                {cmd}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
