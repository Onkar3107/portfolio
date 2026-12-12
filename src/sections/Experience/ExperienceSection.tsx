import React from 'react';
import { Briefcase, Github } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { EXPERIENCE_ITEMS } from '../../data/experience';

export const ExperienceSection: React.FC = () => {
  return (
    <section
      id="experience"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#1A1F26]"
    >
      <SectionHeader index="04" slug="experience" title="Experience" />

      <div className="space-y-4">
        {EXPERIENCE_ITEMS.map((exp) => (
          <article
            key={exp.id}
            className="rounded-lg border border-[#252B32] bg-[#12161B]/90 p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC]">
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{exp.role}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#ECEFF4]">{exp.projectName}</h3>
                <p className="font-mono text-xs text-[#98A2B3]">
                  {exp.organization} · {exp.location}
                </p>
              </div>

              {exp.repoUrl && (
                <a
                  href={exp.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#252B32] bg-[#161B22] font-mono text-xs text-[#ECEFF4] hover:border-[#54E6CC]/45 transition"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {exp.highlights.map((h) => (
                <div
                  key={h.label}
                  className="rounded border border-[#252B32] bg-[#0D1014] px-3 py-2"
                >
                  <span className="font-mono text-[10.5px] text-[#7F8A99] block">{h.label}</span>
                  <span className="font-mono text-sm font-semibold text-[#54E6CC]">{h.value}</span>
                </div>
              ))}
            </div>

            <ul className="space-y-1.5 text-sm text-[#B8C0CC]">
              {exp.responsibilities.map((resp) => (
                <li key={resp} className="flex items-start gap-2">
                  <span className="text-[#54E6CC] font-mono" aria-hidden="true">
                    &gt;
                  </span>
                  <span>{resp}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
};
