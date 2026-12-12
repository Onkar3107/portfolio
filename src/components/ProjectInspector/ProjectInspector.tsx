import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Cpu,
  Github,
  Layers,
  ShieldCheck,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROJECTS, PROJECTS_BY_SLUG } from '../../data/projects';
import type { ProjectSlug } from '../../types/portfolio';
import { ArchitectureDiagram } from '../ArchitectureDiagram/ArchitectureDiagram';
import { TerminalWindow } from '../Terminal/TerminalWindow';

type InspectorTab = 'overview' | 'architecture' | 'decisions' | 'performance';

const TABS: { id: InspectorTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'decisions', label: 'Decisions' },
  { id: 'performance', label: 'Metrics & htop' },
];

export const ProjectInspector: React.FC<{ slug: ProjectSlug }> = ({ slug }) => {
  const project = PROJECTS_BY_SLUG[slug];
  const { selectProject, runCommand } = usePortfolio();

  const [activeTab, setActiveTab] = useState<InspectorTab>('overview');
  const [showDockedTerminal, setShowDockedTerminal] = useState<boolean>(true);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Top Breadcrumb + Project Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F2940] pb-5">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => selectProject(null)}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#9AA7C7] hover:text-[#7AA2F7] transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to ~/onkar</span>
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#E6EDF7]">{project.name}</h1>
            <span className="font-mono text-xs px-2 py-0.5 rounded border border-[#7AA2F7]/40 bg-[#7AA2F7]/10 text-[#7AA2F7]">
              /projects/{project.slug}
            </span>
          </div>
          <p className="font-mono text-xs sm:text-sm text-[#9AA7C7]">{project.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PROJECTS.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => {
                selectProject(p.slug);
              }}
              className={`font-mono text-xs px-3 py-1.5 rounded border transition cursor-pointer ${
                p.slug === project.slug
                  ? 'border-[#7AA2F7] bg-[#7AA2F7]/15 text-[#7AA2F7]'
                  : 'border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#E6EDF7]'
              }`}
            >
              {p.slug}
            </button>
          ))}
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded border border-[#1F2940] bg-[#101626] text-[#E6EDF7] hover:border-[#7AA2F7]/45 transition"
          >
            <Github className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <button
            type="button"
            onClick={() => setShowDockedTerminal((prev) => !prev)}
            className="hidden xl:inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded border border-[#1F2940] bg-[#101626] text-[#9AA7C7] hover:text-[#7AA2F7] cursor-pointer"
          >
            <TerminalIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showDockedTerminal ? 'Hide Shell' : 'Show Shell'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace (Inspector + Optional Docked Terminal on XL) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            showDockedTerminal ? 'xl:col-span-7' : 'xl:col-span-12'
          } rounded-lg border border-[#1F2940] bg-[#101626] overflow-hidden`}
        >
          {/* Inspector Tabs */}
          <div
            role="tablist"
            aria-label="Project inspection tabs"
            className="flex items-center gap-1 overflow-x-auto px-3 pt-3 border-b border-[#1F2940] bg-[#0F1318]"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 font-mono text-xs whitespace-nowrap rounded-t border-b-2 transition cursor-pointer ${
                    active
                      ? 'border-[#7AA2F7] text-[#7AA2F7] bg-[#101626]'
                      : 'border-transparent text-[#8B95A5] hover:text-[#E6EDF7]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel Content */}
          <div className="p-5 sm:p-6 space-y-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#7AA2F7]">
                    Problem Statement
                  </h2>
                  <p className="text-sm text-[#D5DEF0] leading-relaxed">{project.problemStatement}</p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#7AA2F7]">
                    Architecture Summary
                  </h2>
                  <p className="text-sm text-[#B4C0DB] leading-relaxed">
                    {project.architectureSummary}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#7AA2F7]">
                    Main Engineering Contributions
                  </h2>
                  <ul className="space-y-2 text-sm text-[#D5DEF0]">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-[#7AA2F7] font-mono mt-0.5" aria-hidden="true">
                          &gt;
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#7AA2F7]">
                    Technology Stack
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs px-2.5 py-1 rounded border border-[#1F2940] bg-[#0B1020] text-[#E6EDF7]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'architecture' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#7AA2F7] inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Explanatory Architecture Flow</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => runCommand(`cat projects/${project.slug}/architecture.md`)}
                    className="font-mono text-[11px] text-[#9AA7C7] hover:text-[#7AA2F7] cursor-pointer"
                  >
                    cat architecture.md
                  </button>
                </div>
                <ArchitectureDiagram
                  summary={project.diagram.summary}
                  nodes={project.diagram.nodes}
                  edges={project.diagram.edges}
                />
              </div>
            )}

            {activeTab === 'decisions' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#7AA2F7] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Engineering Decisions & Trade-offs</span>
                  </h2>
                </div>

                <div className="space-y-4">
                  {project.decisions.map((decision) => (
                    <div
                      key={decision.title}
                      className="rounded-lg border border-[#1F2940] bg-[#0C1222] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#E6EDF7]">{decision.title}</h3>
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded bg-[#161C24] border border-[#1F2940] text-[#7AA2F7]">
                          {decision.status}
                        </span>
                      </div>
                      <dl className="grid grid-cols-1 gap-2 text-xs">
                        <div>
                          <dt className="font-mono text-[#7E8CAD]">Decision:</dt>
                          <dd className="text-[#D5DEF0]">{decision.chosen}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7E8CAD]">Alternatives Considered:</dt>
                          <dd className="text-[#9AA7C7]">{decision.alternatives}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7E8CAD]">Trade-offs:</dt>
                          <dd className="text-[#9AA7C7]">{decision.tradeOffs}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7E8CAD]">Failure Handling:</dt>
                          <dd className="text-[#9AA7C7]">{decision.failureHandling}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7E8CAD]">Potential Improvement:</dt>
                          <dd className="text-[#9AA7C7]">{decision.futureImprovement}</dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'performance' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#7AA2F7] inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Project Metrics & Methodology</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {project.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded border border-[#1F2940] bg-[#0B1020] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-[#7E8CAD]">{m.label}</span>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#161C24] text-[#7AA2F7]">
                            {m.verified ? 'resume-reported' : 'static'}
                          </span>
                        </div>
                        <div className="font-mono text-xl font-bold text-[#7AA2F7]">{m.value}</div>
                        <p className="text-xs text-[#9AA7C7] leading-relaxed">{m.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* htop-inspired static metadata monitor */}
                <div className="rounded-lg border border-[#1F2940] bg-[#0A0E1A] p-4 font-mono text-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2940] pb-2">
                    <span className="inline-flex items-center gap-1.5 text-[#7AA2F7]">
                      <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>htop — Static Project Metadata</span>
                    </span>
                    <span className="text-[10.5px] text-[#7E8CAD]">
                      live telemetry unavailable (no fabricated CPU/RAM/uptime)
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <dt className="text-[#7E8CAD] text-[11px]">RUNTIME</dt>
                      <dd className="text-[#E6EDF7]">{project.systemMetadata.runtime}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7E8CAD] text-[11px]">PATTERN</dt>
                      <dd className="text-[#E6EDF7]">{project.systemMetadata.architecturePattern}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7E8CAD] text-[11px]">VERIFICATION</dt>
                      <dd className="text-[#E6EDF7]">{project.systemMetadata.testSuite}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7E8CAD] text-[11px]">CONTAINERIZATION</dt>
                      <dd className="text-[#E6EDF7]">{project.systemMetadata.containerization}</dd>
                    </div>
                  </dl>
                  <p className="text-[11px] text-[#6C7685] pt-1 border-t border-[#1A2338]">
                    {project.systemMetadata.dataSourceNote}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Docked Terminal on Desktop XL */}
        {showDockedTerminal && (
          <div className="xl:col-span-5 space-y-3">
            <TerminalWindow variant="compact" />
            <p className="font-mono text-[11px] text-[#7E8CAD] px-1">
              Try <span className="text-[#7AA2F7]">cd ../openpulse</span>,{' '}
              <span className="text-[#7AA2F7]">cat architecture.md</span>, or{' '}
              <span className="text-[#7AA2F7]">cat decisions.md</span>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
