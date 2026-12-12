import React, { useState } from 'react';
import { Check, Copy, FileWarning, Printer, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';
import { PROJECTS } from '../../data/projects';

export const ResumeModal: React.FC = () => {
  const { resumeModalOpen, setResumeModalOpen, setInterfaceMode } = usePortfolio();
  const [copiedSummary, setCopiedSummary] = useState(false);

  if (!resumeModalOpen) return null;

  const plainTextResume = [
    `${PROFILE.name} — ${PROFILE.role}`,
    `${PROFILE.contact.email} | ${PROFILE.contact.github} | ${PROFILE.contact.linkedin}`,
    `Education: ${PROFILE.education.degree}, ${PROFILE.education.institution} (CGPA ${PROFILE.education.cgpa}, ${PROFILE.education.period})`,
    '',
    'Projects:',
    ...PROJECTS.map((p) => `- ${p.name}: ${p.shortDescription}`),
  ].join('\n');

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(plainTextResume);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // ignore clipboard errors in restricted environments
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resume download configuration"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setResumeModalOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#2B3959] bg-[#101626] p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-sm text-[#E6EDF7]">
            <FileWarning className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
            <span>Resume PDF Asset Not Attached</span>
          </div>
          <button
            type="button"
            onClick={() => setResumeModalOpen(false)}
            aria-label="Close resume dialog"
            className="p-1 rounded text-[#7E8CAD] hover:text-[#E6EDF7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#B4C0DB] leading-relaxed">
          To prevent serving a broken download or fabricated PDF, no static file is linked until
          the actual resume PDF is placed in the repository.
        </p>

        <div className="rounded border border-[#1F2940] bg-[#0A0E1A] p-3 font-mono text-xs text-[#9AA7C7] space-y-1">
          <div className="text-[#7AA2F7]">Setup instructions:</div>
          <div>1. Place PDF at public/{PROFILE.resume.suggestedFilename}</div>
          <div>
            2. Set <span className="text-[#E6EDF7]">resume.assetPath</span> in{' '}
            <span className="text-[#E6EDF7]">src/data/profile.ts</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setResumeModalOpen(false);
              setInterfaceMode('recruiter');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#7AA2F7] text-[#0A0E1A] font-mono text-xs font-semibold hover:brightness-105 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Recruiter View</span>
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#1F2940] bg-[#151D33] font-mono text-xs text-[#E6EDF7] hover:border-[#7AA2F7]/45 cursor-pointer"
          >
            {copiedSummary ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#7AA2F7]" aria-hidden="true" />
                <span>Copied Text Summary</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Text Summary</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
