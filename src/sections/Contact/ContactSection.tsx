import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Github, Linkedin, Mail, Send } from 'lucide-react';
import { SectionHeader } from '../../components/SectionHeader';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE } from '../../data/profile';

export const ContactSection: React.FC = () => {
  const { triggerResumeDownload } = usePortfolio();
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Validated mailto draft composer (honest client-side mailto handoff; no fake API success)
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [handoffNote, setHandoffNote] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard API may be blocked in non-HTTPS or headless environments
    }
  };

  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setHandoffNote(null);

    if (honeypot.trim()) {
      return;
    }

    const trimmedName = senderName.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setFormError('Please enter a message of at least 10 characters.');
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`,
    );
    window.location.href = `mailto:${PROFILE.contact.email}?subject=${subject}&body=${body}`;
    setHandoffNote(
      'Opened your email client with the pre-filled message. No message is stored or sent via a backend server.',
    );
  };

  return (
    <section
      id="contact"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[#1A1F26]"
    >
      <SectionHeader
        index="06"
        slug="contact"
        title="Get In Touch"
        subtitle="Available for backend engineering roles, internships, and systems-focused collaborations."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Direct Channels */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[#252B32] bg-[#12161B] p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#54E6CC]">
              Direct Channels
            </h3>

            <div className="space-y-3">
              <div className="rounded border border-[#252B32] bg-[#0D1014] p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-[#7F8A99] block">Email</span>
                  <a
                    href={`mailto:${PROFILE.contact.email}`}
                    className="font-mono text-sm text-[#ECEFF4] hover:text-[#54E6CC] truncate block"
                  >
                    {PROFILE.contact.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#252B32] bg-[#161B22] font-mono text-xs text-[#98A2B3] hover:text-[#54E6CC] cursor-pointer shrink-0"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#54E6CC]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={PROFILE.contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-[#252B32] bg-[#0D1014] p-3 flex items-center justify-between gap-2 hover:border-[#54E6CC]/45 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Github className="w-4 h-4 text-[#54E6CC] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-[#7F8A99] block">GitHub</span>
                    <span className="font-mono text-sm text-[#ECEFF4] truncate block">
                      {PROFILE.contact.githubHandle}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#7F8A99] shrink-0" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-[#252B32] bg-[#0D1014] p-3 flex items-center justify-between gap-2 hover:border-[#54E6CC]/45 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Linkedin className="w-4 h-4 text-[#54E6CC] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-[#7F8A99] block">LinkedIn</span>
                    <span className="font-mono text-sm text-[#ECEFF4] truncate block">
                      {PROFILE.contact.linkedinHandle}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#7F8A99] shrink-0" aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              onClick={triggerResumeDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#54E6CC] text-[#0B0D0F] font-mono text-xs font-semibold hover:brightness-105 transition cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Resume</span>
            </button>
          </div>
        </div>

        {/* Validated Email Draft Composer */}
        <div className="lg:col-span-7 rounded-lg border border-[#252B32] bg-[#12161B] p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#54E6CC]">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Compose Email Draft</span>
            </div>
            <span className="font-mono text-[11px] text-[#7F8A99]">client-side mailto handoff</span>
          </div>

          <form onSubmit={handleComposeSubmit} noValidate className="space-y-4">
            {/* Honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Leave empty</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block font-mono text-xs text-[#98A2B3]">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Recruiter or Engineer name"
                  className="w-full rounded border border-[#252B32] bg-[#0D1014] px-3 py-2 text-sm text-[#ECEFF4] placeholder:text-[#5B6472] focus:border-[#54E6CC] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block font-mono text-xs text-[#98A2B3]">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded border border-[#252B32] bg-[#0D1014] px-3 py-2 text-sm text-[#ECEFF4] placeholder:text-[#5B6472] focus:border-[#54E6CC] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="block font-mono text-xs text-[#98A2B3]">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Role details, project context, or interview availability..."
                className="w-full rounded border border-[#252B32] bg-[#0D1014] px-3 py-2 text-sm text-[#ECEFF4] placeholder:text-[#5B6472] focus:border-[#54E6CC] focus:outline-none resize-y"
              />
            </div>

            {formError && (
              <p role="alert" className="font-mono text-xs text-[#F87171]">
                {formError}
              </p>
            )}
            {handoffNote && (
              <p role="status" className="font-mono text-xs text-[#54E6CC]">
                {handoffNote}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-[#54E6CC]/50 bg-[#171D24] text-[#54E6CC] font-mono text-xs font-medium hover:bg-[#54E6CC]/15 transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open in Email Client</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
