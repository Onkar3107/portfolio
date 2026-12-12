import React from 'react';
import { Award } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { ACHIEVEMENTS } from '../../data/achievements';

export const AchievementsSection: React.FC = () => {
  return (
    <section
      id="achievements"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[#1A1F26]"
    >
      <SectionHeader
        index="05"
        slug="achievements"
        title="Hackathons & Recognition"
        subtitle="Competitive engineering milestones and internship performance recognition."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-[#252B32] bg-[#12161B] p-5 space-y-3 hover:border-[#323A44] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#54E6CC] uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{item.category}</span>
              </span>
              {item.year && (
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#161B22] border border-[#252B32] text-[#98A2B3]">
                  {item.year}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#ECEFF4]">{item.title}</h3>
              <p className="font-mono text-xs text-[#D6DCE5]">{item.event}</p>
            </div>

            <p className="text-xs text-[#8B95A5] leading-relaxed">{item.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
