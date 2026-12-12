import React from 'react';
import { GraduationCap } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { PROFILE } from '../../data/profile';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#1A2338]">
      <SectionHeader index="01" slug="about" title="About" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-lg border border-[#1F2940] bg-[#101626]/90 p-6 space-y-4">
          <p className="text-sm sm:text-[15px] text-[#D5DEF0] leading-relaxed max-w-prose">
            {PROFILE.aboutIntro[0]}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#1F2940]">
            {PROFILE.engineeringFocus.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 text-xs text-[#9AA7C7] leading-relaxed"
              >
                <span className="text-[#7AA2F7] font-mono shrink-0" aria-hidden="true">
                  &gt;
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[#1F2940] bg-[#101626]/90 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#7AA2F7] uppercase tracking-wider">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Education</span>
            </div>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#0B1020] border border-[#1F2940] text-[#9AA7C7]">
              {PROFILE.education.period}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-semibold text-[#E6EDF7]">
              {PROFILE.education.institution}
            </h3>
            <p className="text-sm text-[#9AA7C7]">{PROFILE.education.degree}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded border border-[#1F2940] bg-[#0B1020] px-3 py-2.5">
              <span className="font-mono text-[11px] text-[#7E8CAD] block">CGPA</span>
              <span className="font-mono text-base font-semibold text-[#7AA2F7]">
                {PROFILE.education.cgpa}
              </span>
            </div>
            <div className="rounded border border-[#1F2940] bg-[#0B1020] px-3 py-2.5">
              <span className="font-mono text-[11px] text-[#7E8CAD] block">Graduation</span>
              <span className="font-mono text-base font-semibold text-[#E6EDF7]">
                {PROFILE.education.graduationYear}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
