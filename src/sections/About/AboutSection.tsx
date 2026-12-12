import React from 'react';
import { GraduationCap, Layers, Terminal } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';

export const AboutSection: React.FC = () => {
  const { runCommand } = usePortfolio();

  return (
    <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[#1A1F26]">
      <SectionHeader
        index="01"
        slug="about"
        title="Engineering Background & Focus"
        subtitle="Computer Science undergraduate focused on typed backend architectures, async job pipelines, and retrieval-augmented AI systems."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-lg border border-[#252B32] bg-[#12161B] p-6 space-y-5">
          <div className="space-y-3 text-sm sm:text-[15px] text-[#B8C0CC] leading-relaxed">
            {PROFILE.aboutIntro.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="pt-3 border-t border-[#252B32] space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-[#54E6CC] uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Problems I Work On</span>
            </div>
            <ul className="space-y-2 text-sm text-[#D6DCE5]">
              {PROFILE.engineeringFocus.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="text-[#54E6CC] font-mono mt-0.5" aria-hidden="true">
                    &gt;
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Education Card */}
          <div className="rounded-lg border border-[#252B32] bg-[#12161B] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC] uppercase tracking-wider">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                <span>Education</span>
              </div>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#161C24] border border-[#252B32] text-[#98A2B3]">
                {PROFILE.education.period}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-[#ECEFF4]">
                {PROFILE.education.institution}
              </h3>
              <p className="text-sm text-[#98A2B3]">{PROFILE.education.degree}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded border border-[#252B32] bg-[#0E1217] p-3">
                <span className="font-mono text-[11px] text-[#7F8A99] block">CGPA</span>
                <span className="font-mono text-lg font-semibold text-[#54E6CC]">
                  {PROFILE.education.cgpa}
                </span>
              </div>
              <div className="rounded border border-[#252B32] bg-[#0E1217] p-3">
                <span className="font-mono text-[11px] text-[#7F8A99] block">Graduation</span>
                <span className="font-mono text-lg font-semibold text-[#ECEFF4]">
                  {PROFILE.education.graduationYear}
                </span>
              </div>
            </div>
          </div>

          {/* Terminal Quick-Inspect Card */}
          <div className="rounded-lg border border-[#252B32] bg-[#12161B] p-4 flex items-center justify-between gap-3">
            <div className="font-mono text-xs text-[#98A2B3]">
              Read raw profile in shell:{' '}
              <span className="text-[#ECEFF4]">cat about.md</span>
            </div>
            <button
              type="button"
              onClick={() => runCommand('cat about.md')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#252B32] bg-[#171C22] font-mono text-xs text-[#54E6CC] hover:border-[#54E6CC]/50 transition shrink-0 cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Run</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
