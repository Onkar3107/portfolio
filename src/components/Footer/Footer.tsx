import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';

export const Footer: React.FC = () => {
  const { setShortcutsHelpOpen, setInterfaceMode } = usePortfolio();

  return (
    <footer className="border-t border-[#1F2940] bg-[#080C17]/90 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-[#7E8CAD]">
        <div className="space-y-1">
          <div className="text-[#E6EDF7]">
            <span className="text-[#7AA2F7]">~</span>/{PROFILE.handle} — {PROFILE.role}
          </div>
          <div>
            {PROFILE.education.institution} · CGPA {PROFILE.education.cgpa}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setShortcutsHelpOpen(true)}
            className="hover:text-[#7AA2F7] transition cursor-pointer"
          >
            shortcuts
          </button>
          <button
            type="button"
            onClick={() => setInterfaceMode('recruiter')}
            className="hover:text-[#7AA2F7] transition cursor-pointer"
          >
            recruiter-view
          </button>
          <a
            href={`mailto:${PROFILE.contact.email}`}
            className="inline-flex items-center gap-1 hover:text-[#7AA2F7] transition"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>email</span>
          </a>
          <a
            href={PROFILE.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[#7AA2F7] transition"
          >
            <Github className="w-3.5 h-3.5" aria-hidden="true" />
            <span>github</span>
          </a>
          <a
            href={PROFILE.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[#7AA2F7] transition"
          >
            <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>linkedin</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
