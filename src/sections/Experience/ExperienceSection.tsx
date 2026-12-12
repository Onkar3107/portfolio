import React from 'react';
import { Briefcase, Github, Terminal } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { usePortfolio } from '../../context/PortfolioContext';
import { EXPERIENCE_ITEMS } from '../../data/experience';

export const ExperienceSection: React.FC = () => {
  const { runCommand } = usePortfolio();

  return (
    <section
      id="experience"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[#1A1F26]"
    >
      <SectionHeader
        index="04"
        slug="experience"
        title="Applied Backend Experience"
        subtitle="Production government portal engineering delivered end-to-end."
      />

      <div className="space-y-6">
        {EXPERIENCE_ITEMS.map((exp) => (
          <article
            key={exp.id}
            className="rounded-lg border border-[#252B32] bg-[#12161B] p-6 sm:p-7 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC]">
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{exp.role}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#ECEFF4]">
                  {exp.projectName}
                </h3>
                <p className="font-mono text-xs text-[#98A2B3]">
                  {exp.organization} · {exp.location}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => runCommand('cat experience/vardaan.md')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#252B32] bg-[#161B22] font-mono text-xs text-[#98A2B3] hover:text-[#54E6CC] hover:border-[#54E6CC]/45 transition cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>cat vardaan.md</span>
                </button>
                {exp.repoUrl && (
                  <a
                    href={exp.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#252B32] bg-[#161B22] font-mono text-xs text-[#ECEFF4] hover:border-[#54E6CC]/45 transition"
                  >
                    <Github className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-[#B8C0CC] leading-relaxed">{exp.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {exp.highlights.map((h) => (
                <div
                  key={h.label}
                  className="rounded border border-[#252B32] bg-[#0D1014] px-3.5 py-2.5"
                >
                  <span className="font-mono text-[11px] text-[#7F8A99] block">{h.label}</span>
                  <span className="font-mono text-sm font-semibold text-[#54E6CC]">{h.value}</span>
                </div>
              ))}
            </div>

            <ul className="space-y-2 text-sm text-[#D6DCE5]">
              {exp.responsibilities.map((resp) => (
                <li key={resp} className="flex items-start gap-2.5">
                  <span className="text-[#54E6CC] font-mono mt-0.5" aria-hidden="true">
                    &gt;
                  </span>
                  <span>{resp}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {exp.stack.map((item) => (
                <span
                  key={item}
                  className="font-mono text-xs px-2.5 py-1 rounded bg-[#161B22] border border-[#252B32] text-[#D6DCE5]"
                >
                  {item}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
