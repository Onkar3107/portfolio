import React from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ACHIEVEMENTS } from '../../data/achievements';
import { EXPERIENCE_ITEMS } from '../../data/experience';
import { PROFILE } from '../../data/profile';
import { PROJECTS } from '../../data/projects';

export const RecruiterMode: React.FC = () => {
  const { setInterfaceMode, selectProject, triggerResumeDownload } = usePortfolio();
  const exp = EXPERIENCE_ITEMS[0];

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header Banner */}
      <div className="rounded-lg border border-[#54E6CC]/40 bg-[#12161B] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#54E6CC]/15 text-[#54E6CC] border border-[#54E6CC]/35">
            RECRUITER VIEW — 10-SECOND PROFILE SUMMARY
          </span>
          <button
            type="button"
            onClick={() => setInterfaceMode('hybrid')}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#98A2B3] hover:text-[#54E6CC] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Full Interactive Workspace</span>
          </button>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#ECEFF4]">{PROFILE.name}</h1>
          <p className="text-base text-[#B8C0CC] max-w-3xl">
            {PROFILE.role}. {PROFILE.heroSummary}
          </p>
        </div>

        {/* Contact & Resume CTA */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={triggerResumeDownload}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#54E6CC] text-[#0B0D0F] font-mono text-xs font-semibold hover:brightness-105 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Resume</span>
          </button>
          <a
            href={`mailto:${PROFILE.contact.email}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#252B32] bg-[#0D1014] font-mono text-xs text-[#ECEFF4] hover:border-[#54E6CC]/50"
          >
            <Mail className="w-3.5 h-3.5 text-[#54E6CC]" aria-hidden="true" />
            <span>{PROFILE.contact.email}</span>
          </a>
          <a
            href={PROFILE.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#252B32] bg-[#0D1014] font-mono text-xs text-[#ECEFF4] hover:border-[#54E6CC]/50"
          >
            <Github className="w-3.5 h-3.5 text-[#54E6CC]" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a
            href={PROFILE.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#252B32] bg-[#0D1014] font-mono text-xs text-[#ECEFF4] hover:border-[#54E6CC]/50"
          >
            <Linkedin className="w-3.5 h-3.5 text-[#54E6CC]" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
        </div>
      </div>

      {/* Education + Experience Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[#252B32] bg-[#12161B] p-5 space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC]">
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>EDUCATION</span>
          </div>
          <h2 className="text-lg font-semibold text-[#ECEFF4]">{PROFILE.education.institution}</h2>
          <p className="text-sm text-[#98A2B3]">{PROFILE.education.degree}</p>
          <div className="font-mono text-xs text-[#ECEFF4] pt-1">
            CGPA: <span className="text-[#54E6CC] font-semibold">{PROFILE.education.cgpa}</span> ·
            Graduation: {PROFILE.education.graduationYear}
          </div>
        </div>

        <div className="rounded-lg border border-[#252B32] bg-[#12161B] p-5 space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC]">
            <Briefcase className="w-4 h-4" aria-hidden="true" />
            <span>EXPERIENCE</span>
          </div>
          <h2 className="text-lg font-semibold text-[#ECEFF4]">
            {exp.role} — {exp.projectName}
          </h2>
          <p className="text-sm text-[#98A2B3]">{exp.summary}</p>
        </div>
      </div>

      {/* Three Featured Projects & Verified Metrics */}
      <div className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC]">
          Featured Projects & Key Outcomes
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PROJECTS.map((project) => (
            <div
              key={project.slug}
              className="rounded-lg border border-[#252B32] bg-[#12161B] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#ECEFF4]">{project.name}</h3>
                <p className="text-xs text-[#98A2B3] leading-relaxed">{project.shortDescription}</p>
                <div className="space-y-1 pt-1">
                  {project.metrics.slice(0, 3).map((m) => (
                    <div
                      key={m.label}
                      className="flex items-center justify-between font-mono text-xs border-b border-[#1D222A] pb-1"
                    >
                      <span className="text-[#7F8A99]">{m.label}</span>
                      <span className="text-[#54E6CC] font-semibold">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setInterfaceMode('hybrid');
                  selectProject(project.slug);
                }}
                className="inline-flex items-center gap-1 font-mono text-xs text-[#54E6CC] hover:underline cursor-pointer"
              >
                <span>Open Case Study</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="rounded-lg border border-[#252B32] bg-[#12161B] p-5 space-y-3">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC]">
          <Award className="w-4 h-4" aria-hidden="true" />
          <span>ACHIEVEMENTS</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((ach) => (
            <div key={ach.id} className="rounded border border-[#252B32] bg-[#0D1014] p-3">
              <div className="text-sm font-semibold text-[#ECEFF4]">{ach.title}</div>
              <div className="font-mono text-xs text-[#98A2B3]">{ach.event}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};
