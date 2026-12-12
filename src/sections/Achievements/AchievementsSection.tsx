import React from 'react';
import { Award } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { ACHIEVEMENTS } from '../../data/achievements';

export const AchievementsSection: React.FC = () => {
  return (
    <section
      id="achievements"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#1A2338]"
    >
      <SectionHeader index="05" slug="achievements" title="Achievements" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {ACHIEVEMENTS.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-[#1F2940] bg-[#101626]/90 p-5 space-y-2 hover:border-[#323A44] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7AA2F7] uppercase">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{item.category}</span>
              </span>
              {item.year && (
                <span className="font-mono text-xs text-[#7E8CAD]">{item.year}</span>
              )}
            </div>

            <h3 className="text-base font-bold text-[#E6EDF7]">{item.title}</h3>
            <p className="font-mono text-xs text-[#9AA7C7]">{item.event}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
