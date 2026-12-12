import React from 'react';
import { SectionHeader } from '../../components/SectionHeader';
import { SKILL_GROUPS } from '../../data/skills';

export const SkillsSection: React.FC = () => {
  return (
    <section id="skills" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#1A2338]">
      <SectionHeader index="02" slug="skills" title="Technical Stack" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SKILL_GROUPS.map((group) => (
          <div
            key={group.id}
            className="rounded-lg border border-[#1F2940] bg-[#101626]/90 p-5 space-y-3 hover:border-[#323A44] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#E6EDF7]">{group.label}</h3>
              <span className="font-mono text-[11px] text-[#7AA2F7]">{group.cliKey}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-xs px-2.5 py-1 rounded border border-[#1F2940] bg-[#0B1020] text-[#D5DEF0]"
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
