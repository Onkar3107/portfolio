import React from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROJECTS } from '../../data/projects';

export const ProjectsSection: React.FC = () => {
  const { selectProject } = usePortfolio();

  return (
    <section
      id="projects"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#1A2338]"
    >
      <SectionHeader
        index="03"
        slug="projects"
        title="Projects"
        subtitle="Click Case Study on any project for architecture diagrams, engineering trade-offs, and system metrics."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {PROJECTS.map((project) => (
          <article
            key={project.slug}
            className="rounded-lg border border-[#1F2940] bg-[#101626]/90 p-5 flex flex-col justify-between gap-5 hover:border-[#7AA2F7]/45 transition-colors"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-[#BB9AF7]">{project.accentLabel}</span>
                <span className="text-[#6C7685]">/projects/{project.slug}</span>
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#E6EDF7]">{project.name}</h3>
                <p className="text-sm text-[#9AA7C7] leading-relaxed">{project.shortDescription}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {project.metrics.slice(0, 2).map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded border border-[#1F2940] bg-[#0B1020] px-2.5 py-2"
                  >
                    <div className="font-mono text-[10.5px] text-[#7E8CAD] truncate">
                      {metric.label}
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#7AA2F7]">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {project.stack.slice(0, 6).map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#151D33] border border-[#1F2940] text-[#D5DEF0]"
                  >
                    {tech}
                  </span>
                ))}
                {project.stack.length > 6 && (
                  <span className="font-mono text-[11px] px-2 py-0.5 text-[#7E8CAD]">
                    +{project.stack.length - 6}
                  </span>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#1F2940] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => selectProject(project.slug)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#7AA2F7] text-[#0A0E1A] font-mono text-xs font-semibold hover:brightness-105 transition cursor-pointer"
              >
                <span>View Case Study</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-[#1F2940] bg-[#151D33] font-mono text-xs text-[#9AA7C7] hover:text-[#E6EDF7] hover:border-[#323A44] transition"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-[#1F2940] text-xs font-mono text-[#7AA2F7]"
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
    </section>
  );
};
