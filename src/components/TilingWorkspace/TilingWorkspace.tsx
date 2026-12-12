import React, { useState } from 'react';
import { ArrowDown, ArrowRight, LayoutGrid, Maximize2, Terminal } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';
import { AboutSection } from '../../sections/About/AboutSection';
import { AchievementsSection } from '../../sections/Achievements/AchievementsSection';
import { ContactSection } from '../../sections/Contact/ContactSection';
import { ExperienceSection } from '../../sections/Experience/ExperienceSection';
import { ProjectsSection } from '../../sections/Projects/ProjectsSection';
import { SkillsSection } from '../../sections/Skills/SkillsSection';
import { TerminalWindow } from '../Terminal/TerminalWindow';

export const TilingWorkspace: React.FC = () => {
  const {
    activeSection,
    terminalOpen,
    navigateToSection,
    triggerResumeDownload,
    setTerminalOpen,
    setTerminalMinimized,
    setInterfaceMode,
  } = usePortfolio();

  const [focusedPane, setFocusedPane] = useState<'master' | 'terminal'>('master');

  const isFocusedFilter = activeSection !== 'home';

  return (
    <main className="max-w-[1440px] mx-auto px-3 sm:px-4 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* Left Tiled Master Window */}
        <section
          aria-label="Portfolio master workspace window"
          onClick={() => setFocusedPane('master')}
          className={`${
            terminalOpen ? 'lg:col-span-7' : 'lg:col-span-12'
          } rounded-lg border transition-colors bg-[#101626]/92 shadow-[0_18px_45px_rgba(0,0,0,0.45)] overflow-hidden ${
            focusedPane === 'master' ? 'border-[#7AA2F7]/75' : 'border-[#1F2940]'
          }`}
        >
          {/* Hyprland Window Titlebar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-[#1F2940] bg-[#0D1321] font-mono text-[11.5px]">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  focusedPane === 'master' ? 'bg-[#7AA2F7]' : 'bg-[#3B486B]'
                }`}
                aria-hidden="true"
              />
              <span className="text-[#E6EDF7] font-medium">
                ws:{activeSection} — {PROFILE.name}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isFocusedFilter && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToSection('home');
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#1F2940] bg-[#151D33] text-[#BB9AF7] hover:border-[#BB9AF7]/60 transition cursor-pointer text-[11px]"
                >
                  <LayoutGrid className="w-3 h-3" aria-hidden="true" />
                  <span>all panes</span>
                </button>
              )}
              {!terminalOpen && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTerminalOpen(true);
                    setTerminalMinimized(false);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#7AA2F7]/50 bg-[#7AA2F7]/15 text-[#7AA2F7] cursor-pointer text-[11px]"
                >
                  <Terminal className="w-3 h-3" aria-hidden="true" />
                  <span>open zsh</span>
                </button>
              )}
            </div>
          </div>

          {/* Tiled Pane Body */}
          <div className="divide-y divide-[#1A2338]">
            {/* Hero Tile (always visible on home) */}
            {activeSection === 'home' && (
              <section id="home" className="p-6 sm:p-8 space-y-6 animate-fade-up">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider uppercase text-[#7AA2F7]">
                  <span
                    className="w-2 h-2 rounded-full bg-[#7AA2F7] shadow-[0_0_10px_rgba(122,162,247,0.75)]"
                    aria-hidden="true"
                  />
                  <span>{PROFILE.statusText}</span>
                </div>

                <div className="space-y-3">
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#E6EDF7] leading-[1.08]">
                    {PROFILE.name}
                  </h1>
                  <p className="text-sm sm:text-base text-[#9AA7C7] max-w-xl leading-relaxed">
                    {PROFILE.heroSummary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9AA7C7]">
                  {PROFILE.heroHighlights.map((item, idx) => (
                    <React.Fragment key={item}>
                      <span className="text-[#E6EDF7]">{item}</span>
                      {idx < PROFILE.heroHighlights.length - 1 && (
                        <span className="text-[#3B486B]" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigateToSection('projects')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#7AA2F7] text-[#0A0E1A] font-mono text-xs sm:text-sm font-semibold hover:brightness-110 transition cursor-pointer"
                  >
                    <span>View Projects</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={triggerResumeDownload}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#BB9AF7]/50 bg-[#151D33] text-[#BB9AF7] font-mono text-xs sm:text-sm font-medium hover:bg-[#BB9AF7]/15 transition cursor-pointer"
                  >
                    <span>Download Resume</span>
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setInterfaceMode('recruiter')}
                    className="font-mono text-xs text-[#8B98B8] hover:text-[#7AA2F7] underline underline-offset-4 cursor-pointer"
                  >
                    Recruiter View
                  </button>
                </div>
              </section>
            )}

            {/* Focused or Overview Workspace Panes */}
            {(activeSection === 'home' || activeSection === 'about') && <AboutSection />}
            {(activeSection === 'home' || activeSection === 'skills') && <SkillsSection />}
            {(activeSection === 'home' || activeSection === 'projects') && <ProjectsSection />}
            {(activeSection === 'home' || activeSection === 'experience') && <ExperienceSection />}
            {(activeSection === 'home' || activeSection === 'achievements') && (
              <AchievementsSection />
            )}
            {(activeSection === 'home' || activeSection === 'contact') && <ContactSection />}
          </div>
        </section>

        {/* Right Tiled Interactive Terminal Window (sticky on desktop so it stays docked while browsing!) */}
        {terminalOpen && (
          <aside
            aria-label="Tiled terminal window"
            onClick={() => setFocusedPane('terminal')}
            className={`lg:col-span-5 lg:sticky lg:top-[64px] rounded-lg transition-colors ${
              focusedPane === 'terminal' ? 'ring-1 ring-[#7AA2F7]/75' : ''
            }`}
          >
            <TerminalWindow variant="tiled" />

            <div className="mt-2 px-2 flex items-center justify-between font-mono text-[11px] text-[#6C7999]">
              <span>[tile:right] zsh interactive shell</span>
              <button
                type="button"
                onClick={() => setInterfaceMode('terminal')}
                className="inline-flex items-center gap-1 hover:text-[#7AA2F7] cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span>fullscreen</span>
              </button>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
};
