import React from 'react';
import { SectionHeader } from '../../components/SectionHeader';
import { SKILL_GROUPS } from '../../data/skills';

export const SkillsSection: React.FC = () => {
  return (
    <section id="skills" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[#1A1F26]">
      <SectionHeader
        index="02"
        slug="skills"
        title="Technical Stack & Core Foundations"
        subtitle="Technologies applied across backend services, databases, AI orchestration, and containerized deployments."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SKILL_GROUPS.map((group) => (
          <div
            key={group.id}
            className="rounded-lg border border-[#252B32] bg-[#12161B] p-5 flex flex-col justify-between gap-4 hover:border-[#323A44] transition-colors"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-[#ECEFF4]">{group.label}</h3>
                <span className="font-mono text-[11px] text-[#54E6CC]">{group.cliKey}</span>
              </div>
              <p className="text-xs text-[#8B95A5] leading-relaxed">{group.description}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-xs px-2.5 py-1 rounded border border-[#252B32] bg-[#0D1014] text-[#D6DCE5]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
