import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Cpu,
  GitBranch,
  Github,
  Layers,
  Play,
  ShieldCheck,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROJECTS, PROJECTS_BY_SLUG } from '../../data/projects';
import type { ApiExample, ProjectSlug } from '../../types/portfolio';
import { ArchitectureDiagram } from '../ArchitectureDiagram/ArchitectureDiagram';
import { TerminalWindow } from '../Terminal/TerminalWindow';

type InspectorTab = 'overview' | 'architecture' | 'decisions' | 'performance' | 'api' | 'milestones';

const TABS: { id: InspectorTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'decisions', label: 'Decisions' },
  { id: 'performance', label: 'Metrics & htop' },
  { id: 'api', label: 'API Playground' },
  { id: 'milestones', label: 'Milestones' },
];

export const ProjectInspector: React.FC<{ slug: ProjectSlug }> = ({ slug }) => {
  const project = PROJECTS_BY_SLUG[slug];
  const { selectProject, runCommand } = usePortfolio();

  const [activeTab, setActiveTab] = useState<InspectorTab>('overview');
  const [selectedApiId, setSelectedApiId] = useState<string>(project.apiExamples[0]?.id ?? '');
  const [simulatedResponse, setSimulatedResponse] = useState<ApiExample | null>(null);
  const [showDockedTerminal, setShowDockedTerminal] = useState<boolean>(true);

  const currentApiExample =
    project.apiExamples.find((ex) => ex.id === selectedApiId) ?? project.apiExamples[0];

  const handleRunSimulation = () => {
    if (currentApiExample) {
      setSimulatedResponse(currentApiExample);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Top Breadcrumb + Project Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#252B32] pb-5">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => selectProject(null)}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#98A2B3] hover:text-[#54E6CC] transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to ~/onkar</span>
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#ECEFF4]">{project.name}</h1>
            <span className="font-mono text-xs px-2 py-0.5 rounded border border-[#54E6CC]/40 bg-[#54E6CC]/10 text-[#54E6CC]">
              /projects/{project.slug}
            </span>
          </div>
          <p className="font-mono text-xs sm:text-sm text-[#98A2B3]">{project.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PROJECTS.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => {
                selectProject(p.slug);
                setSimulatedResponse(null);
                setSelectedApiId(p.apiExamples[0]?.id ?? '');
              }}
              className={`font-mono text-xs px-3 py-1.5 rounded border transition cursor-pointer ${
                p.slug === project.slug
                  ? 'border-[#54E6CC] bg-[#54E6CC]/15 text-[#54E6CC]'
                  : 'border-[#252B32] bg-[#12161B] text-[#98A2B3] hover:text-[#ECEFF4]'
              }`}
            >
              {p.slug}
            </button>
          ))}
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded border border-[#252B32] bg-[#12161B] text-[#ECEFF4] hover:border-[#54E6CC]/45 transition"
          >
            <Github className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <button
            type="button"
            onClick={() => setShowDockedTerminal((prev) => !prev)}
            className="hidden xl:inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded border border-[#252B32] bg-[#12161B] text-[#98A2B3] hover:text-[#54E6CC] cursor-pointer"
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
          } rounded-lg border border-[#252B32] bg-[#12161B] overflow-hidden`}
        >
          {/* Inspector Tabs */}
          <div
            role="tablist"
            aria-label="Project inspection tabs"
            className="flex items-center gap-1 overflow-x-auto px-3 pt-3 border-b border-[#252B32] bg-[#0F1318]"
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
                      ? 'border-[#54E6CC] text-[#54E6CC] bg-[#12161B]'
                      : 'border-transparent text-[#8B95A5] hover:text-[#ECEFF4]'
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
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC]">
                    Problem Statement
                  </h2>
                  <p className="text-sm text-[#D6DCE5] leading-relaxed">{project.problemStatement}</p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC]">
                    Architecture Summary
                  </h2>
                  <p className="text-sm text-[#B8C0CC] leading-relaxed">
                    {project.architectureSummary}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC]">
                    Main Engineering Contributions
                  </h2>
                  <ul className="space-y-2 text-sm text-[#D6DCE5]">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-[#54E6CC] font-mono mt-0.5" aria-hidden="true">
                          &gt;
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC]">
                    Technology Stack
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs px-2.5 py-1 rounded border border-[#252B32] bg-[#0D1014] text-[#ECEFF4]"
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
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC] inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Explanatory Architecture Flow</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => runCommand(`cat projects/${project.slug}/architecture.md`)}
                    className="font-mono text-[11px] text-[#98A2B3] hover:text-[#54E6CC] cursor-pointer"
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
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Engineering Decisions & Trade-offs</span>
                  </h2>
                </div>

                <div className="space-y-4">
                  {project.decisions.map((decision) => (
                    <div
                      key={decision.title}
                      className="rounded-lg border border-[#252B32] bg-[#0E1217] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#ECEFF4]">{decision.title}</h3>
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded bg-[#161C24] border border-[#252B32] text-[#54E6CC]">
                          {decision.status}
                        </span>
                      </div>
                      <dl className="grid grid-cols-1 gap-2 text-xs">
                        <div>
                          <dt className="font-mono text-[#7F8A99]">Decision:</dt>
                          <dd className="text-[#D6DCE5]">{decision.chosen}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7F8A99]">Alternatives Considered:</dt>
                          <dd className="text-[#98A2B3]">{decision.alternatives}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7F8A99]">Trade-offs:</dt>
                          <dd className="text-[#98A2B3]">{decision.tradeOffs}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7F8A99]">Failure Handling:</dt>
                          <dd className="text-[#98A2B3]">{decision.failureHandling}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[#7F8A99]">Potential Improvement:</dt>
                          <dd className="text-[#98A2B3]">{decision.futureImprovement}</dd>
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
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC] inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Project Metrics & Methodology</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {project.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded border border-[#252B32] bg-[#0D1014] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-[#7F8A99]">{m.label}</span>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#161C24] text-[#54E6CC]">
                            {m.verified ? 'resume-reported' : 'static'}
                          </span>
                        </div>
                        <div className="font-mono text-xl font-bold text-[#54E6CC]">{m.value}</div>
                        <p className="text-xs text-[#98A2B3] leading-relaxed">{m.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* htop-inspired static metadata monitor */}
                <div className="rounded-lg border border-[#252B32] bg-[#0B0D0F] p-4 font-mono text-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252B32] pb-2">
                    <span className="inline-flex items-center gap-1.5 text-[#54E6CC]">
                      <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>htop — Static Project Metadata</span>
                    </span>
                    <span className="text-[10.5px] text-[#7F8A99]">
                      live telemetry unavailable (no fabricated CPU/RAM/uptime)
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <dt className="text-[#7F8A99] text-[11px]">RUNTIME</dt>
                      <dd className="text-[#ECEFF4]">{project.systemMetadata.runtime}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7F8A99] text-[11px]">PATTERN</dt>
                      <dd className="text-[#ECEFF4]">{project.systemMetadata.architecturePattern}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7F8A99] text-[11px]">VERIFICATION</dt>
                      <dd className="text-[#ECEFF4]">{project.systemMetadata.testSuite}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7F8A99] text-[11px]">CONTAINERIZATION</dt>
                      <dd className="text-[#ECEFF4]">{project.systemMetadata.containerization}</dd>
                    </div>
                  </dl>
                  <p className="text-[11px] text-[#6C7685] pt-1 border-t border-[#1A1F26]">
                    {project.systemMetadata.dataSourceNote}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-3 py-2 text-xs font-mono text-[#FCD34D]">
                  <span>SIMULATION MODE — Illustrative fixtures only (no live backend server)</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.apiExamples.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setSelectedApiId(ex.id);
                        setSimulatedResponse(null);
                      }}
                      className={`px-3 py-1.5 rounded border font-mono text-xs transition cursor-pointer ${
                        currentApiExample?.id === ex.id
                          ? 'border-[#54E6CC] bg-[#54E6CC]/15 text-[#54E6CC]'
                          : 'border-[#252B32] bg-[#0D1014] text-[#98A2B3] hover:text-[#ECEFF4]'
                      }`}
                    >
                      <span className="font-semibold mr-1.5">{ex.method}</span>
                      <span>{ex.path}</span>
                    </button>
                  ))}
                </div>

                {currentApiExample && (
                  <div className="rounded-lg border border-[#252B32] bg-[#0D1014] p-4 space-y-4 font-mono text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#ECEFF4]">
                          {currentApiExample.title}
                        </h3>
                        <p className="text-[#8B95A5] font-sans text-xs mt-0.5">
                          {currentApiExample.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleRunSimulation}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#54E6CC] text-[#0B0D0F] font-semibold hover:brightness-105 transition self-start cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Simulate Request</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] text-[#7F8A99]">REQUEST HEADERS</span>
                        <pre className="p-2.5 rounded border border-[#252B32] bg-[#12161B] text-[#D6DCE5] overflow-x-auto">
                          {JSON.stringify(currentApiExample.requestHeaders, null, 2)}
                        </pre>
                      </div>
                      {currentApiExample.requestBody && (
                        <div className="space-y-1">
                          <span className="text-[11px] text-[#7F8A99]">REQUEST BODY</span>
                          <pre className="p-2.5 rounded border border-[#252B32] bg-[#12161B] text-[#D6DCE5] overflow-x-auto">
                            {JSON.stringify(currentApiExample.requestBody, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>

                    {simulatedResponse && (
                      <div className="space-y-2 pt-3 border-t border-[#252B32]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#54E6CC]">
                            SIMULATED RESPONSE: {simulatedResponse.responseStatus}{' '}
                            {simulatedResponse.responseStatusText}
                          </span>
                          <span className="text-[10.5px] text-[#7F8A99]">static fixture</span>
                        </div>
                        <pre className="p-3 rounded border border-[#54E6CC]/30 bg-[#12161B] text-[#ECEFF4] overflow-x-auto">
                          {JSON.stringify(simulatedResponse.responseBody, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'milestones' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC] inline-flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Engineering Milestones (git log --oneline style)</span>
                  </h2>
                  <span className="font-mono text-[10.5px] text-[#7F8A99]">
                    curated project milestones
                  </span>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  {project.milestones.map((m) => (
                    <div
                      key={m.hash}
                      className="rounded border border-[#252B32] bg-[#0D1014] p-3 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[#FBBF24]">{m.hash}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#161C24] text-[#54E6CC] text-[10.5px]">
                          {m.scope}
                        </span>
                        <span className="text-[#ECEFF4] font-semibold">{m.message}</span>
                      </div>
                      <p className="text-[#98A2B3] font-sans text-xs pl-1">{m.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Docked Terminal on Desktop XL */}
        {showDockedTerminal && (
          <div className="xl:col-span-5 space-y-3">
            <TerminalWindow variant="compact" />
            <p className="font-mono text-[11px] text-[#7F8A99] px-1">
              Try <span className="text-[#54E6CC]">cd ../openpulse</span>,{' '}
              <span className="text-[#54E6CC]">cat architecture.md</span>, or{' '}
              <span className="text-[#54E6CC]">cat decisions.md</span>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
