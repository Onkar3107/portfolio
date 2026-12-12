import React from 'react';
import { Briefcase, Github } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { EXPERIENCE_ITEMS } from '../../data/experience';

export const ExperienceSection: React.FC = () => {
  return (
    <section
      id="experience"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#1A2338]"
    >
      <SectionHeader index="04" slug="experience" title="Experience" />

      <div className="space-y-4">
        {EXPERIENCE_ITEMS.map((exp) => (
          <article
            key={exp.id}
            className="rounded-lg border border-[#1F2940] bg-[#101626]/90 p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[#7AA2F7]">
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{exp.role}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#E6EDF7]">{exp.projectName}</h3>
                <p className="font-mono text-xs text-[#9AA7C7]">
                  {exp.organization} · {exp.location}
                </p>
              </div>

              {exp.repoUrl && (
                <a
                  href={exp.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#1F2940] bg-[#151D33] font-mono text-xs text-[#E6EDF7] hover:border-[#7AA2F7]/45 transition"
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
                  className="rounded border border-[#1F2940] bg-[#0B1020] px-3 py-2"
                >
                  <span className="font-mono text-[10.5px] text-[#7E8CAD] block">{h.label}</span>
                  <span className="font-mono text-sm font-semibold text-[#7AA2F7]">{h.value}</span>
                </div>
              ))}
            </div>

            <ul className="space-y-1.5 text-sm text-[#B4C0DB]">
              {exp.responsibilities.map((resp) => (
                <li key={resp} className="flex items-start gap-2">
                  <span className="text-[#7AA2F7] font-mono" aria-hidden="true">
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
