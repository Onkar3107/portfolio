import React from 'react';
import { ArrowUpRight, BookOpen, Cpu, ExternalLink, Github, Terminal } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { usePortfolio } from '../../context/PortfolioContext';
import { ENGINEERING_NOTES } from '../../data/notes';
import { PROJECTS } from '../../data/projects';

export const ProjectsSection: React.FC = () => {
  const { selectProject, runCommand } = usePortfolio();

  return (
    <section
      id="projects"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[#1A1F26]"
    >
      <SectionHeader
        index="03"
        slug="projects"
        title="Featured Engineering Projects"
        subtitle="Select any project to open the interactive Project Inspector—including architecture diagrams, engineering trade-offs, system metadata, and API simulations."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {PROJECTS.map((project) => (
          <article
            key={project.slug}
            className="rounded-lg border border-[#252B32] bg-[#12161B] p-6 flex flex-col justify-between gap-5 hover:border-[#54E6CC]/45 transition-colors"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-[#54E6CC] tracking-wider">{project.accentLabel}</span>
                <span className="text-[#7F8A99]">/projects/{project.slug}</span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-[#ECEFF4]">{project.name}</h3>
                <p className="font-mono text-xs text-[#98A2B3]">{project.tagline}</p>
              </div>

              <p className="text-sm text-[#B8C0CC] leading-relaxed">{project.shortDescription}</p>

              {/* Verified Metrics */}
              <div className="grid grid-cols-2 gap-2">
                {project.metrics.slice(0, 2).map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded border border-[#252B32] bg-[#0D1014] px-2.5 py-2"
                  >
                    <div className="font-mono text-[10.5px] text-[#7F8A99] truncate">
                      {metric.label}
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#54E6CC]">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Challenge */}
              <div className="space-y-1.5 pt-1">
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7F8A99] uppercase tracking-wider">
                  <Cpu className="w-3 h-3 text-[#54E6CC]" aria-hidden="true" />
                  <span>Key Engineering Challenges</span>
                </div>
                <ul className="space-y-1 text-xs text-[#98A2B3]">
                  {project.challenges.slice(0, 2).map((ch) => (
                    <li key={ch} className="flex items-start gap-2">
                      <span className="text-[#54E6CC] font-mono" aria-hidden="true">
                        -
                      </span>
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#161B22] border border-[#252B32] text-[#D6DCE5]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Card Actions */}
            <div className="pt-4 border-t border-[#252B32] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => selectProject(project.slug)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#54E6CC] text-[#0B0D0F] font-mono text-xs font-semibold hover:brightness-105 transition cursor-pointer"
              >
                <span>View Case Study</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => runCommand(`cat projects/${project.slug}.md`)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-[#252B32] bg-[#161B22] font-mono text-xs text-[#98A2B3] hover:text-[#54E6CC] hover:border-[#54E6CC]/45 transition cursor-pointer"
                  title={`Run cat projects/${project.slug}.md`}
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>cat</span>
                </button>

                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-[#252B32] bg-[#161B22] font-mono text-xs text-[#98A2B3] hover:text-[#ECEFF4] hover:border-[#323A44] transition"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-[#252B32] text-xs font-mono text-[#54E6CC]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live</span>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Engineering Notes derived from actual project work */}
      <div className="mt-10 rounded-lg border border-[#252B32] bg-[#101419] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>ENGINEERING NOTES (BASED ON PROJECT ARCHITECTURE)</span>
          </div>
          <span className="font-mono text-[11px] text-[#7F8A99]">
            internal architecture summaries
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ENGINEERING_NOTES.map((note) => (
            <div
              key={note.id}
              className="rounded border border-[#252B32] bg-[#12161B] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <span className="font-mono text-[10.5px] text-[#54E6CC] uppercase">
                  {note.topic}
                </span>
                <h4 className="text-sm font-semibold text-[#ECEFF4]">{note.title}</h4>
                <p className="text-xs text-[#98A2B3] leading-relaxed">{note.summary}</p>
              </div>
              {note.relatedProject !== 'vardaan' && (
                <button
                  type="button"
                  onClick={() => selectProject(note.relatedProject as 'videotube' | 'openpulse' | 'voice-agent')}
                  className="self-start font-mono text-[11px] text-[#54E6CC] hover:underline cursor-pointer"
                >
                  Inspect {note.relatedProject} &rarr;
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
