import React from 'react';
import { ArrowDown, ArrowRight, Terminal } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';
import { TerminalWindow } from '../Terminal/TerminalWindow';

export const Hero: React.FC = () => {
  const {
    terminalOpen,
    navigateToSection,
    triggerResumeDownload,
    setTerminalOpen,
    setTerminalMinimized,
    setInterfaceMode,
  } = usePortfolio();

  return (
    <section
      id="home"
      className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2.5 font-mono text-[11.5px] tracking-wider uppercase text-[#7AA2F7]">
            <span className="w-2.5 h-1.5 rounded-full bg-[#7AA2F7] shadow-[0_0_8px_rgba(84,230,204,0.6)]" aria-hidden="true" />
            <span>{PROFILE.statusText}</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#E6EDF7] leading-[1.08]">
              {PROFILE.name}
            </h1>
            <p className="text-base sm:text-lg text-[#9AA7C7] max-w-xl leading-relaxed">
              {PROFILE.heroSummary}
            </p>
          </div>

          {/* Compact Technical Highlights */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9AA7C7]">
            {PROFILE.heroHighlights.map((item, idx) => (
              <React.Fragment key={item}>
                <span className="text-[#D5DEF0]">{item}</span>
                {idx < PROFILE.heroHighlights.length - 1 && (
                  <span className="text-[#4B5563]" aria-hidden="true">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={() => navigateToSection('projects')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#7AA2F7] text-[#0A0E1A] font-mono text-sm font-semibold hover:brightness-105 transition cursor-pointer"
            >
              <span>View Projects</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={triggerResumeDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#7AA2F7]/45 bg-[#101626] text-[#7AA2F7] font-mono text-sm font-medium hover:bg-[#7AA2F7]/10 transition cursor-pointer"
            >
              <span>Download Resume</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Subtle Mode Hint */}
          <p className="text-xs font-mono text-[#6C7685]">
            Tip: Explore via the interactive terminal, press{' '}
            <kbd className="px-1.5 py-0.5 rounded border border-[#1F2940] bg-[#101626] text-[#9AA7C7]">
              Ctrl+K
            </kbd>{' '}
            for command palette, or switch to{' '}
            <button
              type="button"
              onClick={() => setInterfaceMode('recruiter')}
              className="text-[#7AA2F7] hover:underline cursor-pointer"
            >
              Recruiter View
            </button>
            .
          </p>
        </div>

        {/* Right Column: Floating Interactive Terminal */}
        <div className="lg:col-span-6 w-full">
          {terminalOpen ? (
            <TerminalWindow />
          ) : (
            <div className="rounded-lg border border-dashed border-[#273452] bg-[#101626]/60 p-8 text-center space-y-3">
              <Terminal className="w-8 h-8 text-[#7AA2F7] mx-auto" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-mono text-sm text-[#E6EDF7]">Terminal session minimized</p>
                <p className="text-xs text-[#7E8CAD]">
                  Press <kbd className="px-1 rounded bg-[#1A2028]">Ctrl+`</kbd> or reopen to run
                  commands.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTerminalOpen(true);
                  setTerminalMinimized(false);
                }}
                className="px-3.5 py-1.5 rounded bg-[#7AA2F7]/15 border border-[#7AA2F7]/45 text-[#7AA2F7] font-mono text-xs hover:bg-[#7AA2F7]/20 transition cursor-pointer"
              >
                Reopen Terminal
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
