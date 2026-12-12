import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import type { TerminalOutputBlock } from '../../terminal/types';

interface TerminalOutputProps {
  blocks: TerminalOutputBlock[];
  onQuickCommand: (cmd: string) => void;
  onResumeClick: () => void;
}

export const TerminalOutput: React.FC<TerminalOutputProps> = ({
  blocks,
  onQuickCommand,
  onResumeClick,
}) => {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Clipboard may be unavailable in test/restricted contexts
    }
  };

  return (
    <div className="space-y-2 text-[12.5px] leading-relaxed font-mono">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'text': {
            const toneClass =
              block.tone === 'accent'
                ? 'text-[#54E6CC] font-medium'
                : block.tone === 'success'
                  ? 'text-emerald-400'
                  : block.tone === 'warning'
                    ? 'text-[#FBBF24]'
                    : block.tone === 'muted'
                      ? 'text-[#7F8A99]'
                      : 'text-[#D6DCE5]';
            return (
              <p key={idx} className={`whitespace-pre-wrap break-words ${toneClass}`}>
                {block.text}
              </p>
            );
          }

          case 'pre':
            return (
              <pre
                key={idx}
                className="overflow-x-auto whitespace-pre text-[12px] leading-[1.45] text-[#D6DCE5]"
              >
                {block.text}
              </pre>
            );

          case 'list':
            return (
              <div key={idx} className="space-y-1">
                {block.title && <div className="text-[#54E6CC] font-medium">{block.title}</div>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 pl-1">
                  {block.items.map((item, itemIdx) => (
                    <span
                      key={itemIdx}
                      className={item.endsWith('/') ? 'text-[#54E6CC]' : 'text-[#D6DCE5]'}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            );

          case 'table':
            return (
              <div key={idx} className="space-y-1.5">
                {block.title && <div className="text-[#54E6CC] font-medium">{block.title}</div>}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#252B32] text-[#7F8A99] text-[11px] uppercase tracking-wider">
                        {block.headers.map((h) => (
                          <th key={h} className="py-1 pr-4 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-[#1A1F26]/70 last:border-b-0">
                          <td className="py-1 pr-4 text-[#ECEFF4] whitespace-nowrap align-top">
                            <button
                              type="button"
                              onClick={() => onQuickCommand(row[0])}
                              className="text-left hover:text-[#54E6CC] transition-colors cursor-pointer"
                              title={`Run "${row[0]}"`}
                            >
                              {row[0]}
                            </button>
                          </td>
                          <td className="py-1 text-[#98A2B3] align-top">{row[1]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );

          case 'links':
            return (
              <div key={idx} className="space-y-1">
                {block.title && <div className="text-[#54E6CC] font-medium">{block.title}</div>}
                <div className="space-y-1 pl-1">
                  {block.links.map((link) => (
                    <div key={link.label} className="flex flex-wrap items-center gap-2">
                      <span className="text-[#7F8A99] w-20">{link.label}:</span>
                      {link.action === 'resume' ? (
                        <button
                          type="button"
                          onClick={onResumeClick}
                          className="text-[#54E6CC] hover:underline cursor-pointer"
                        >
                          {link.value}
                        </button>
                      ) : link.href ? (
                        <a
                          href={link.href}
                          target={link.href.startsWith('http') ? '_blank' : undefined}
                          rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="text-[#54E6CC] hover:underline inline-flex items-center gap-1"
                        >
                          {link.value}
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[#ECEFF4]">{link.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );

          case 'project-summary':
            return (
              <div
                key={idx}
                className="rounded border border-[#252B32] bg-[#0E1217] p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#ECEFF4] font-semibold">{block.name}</span>
                  <button
                    type="button"
                    onClick={() => onQuickCommand(`inspect ${block.slug}`)}
                    className="text-[11px] px-2 py-0.5 rounded border border-[#54E6CC]/40 text-[#54E6CC] hover:bg-[#54E6CC]/10 transition-colors cursor-pointer"
                  >
                    inspect {block.slug}
                  </button>
                </div>
                <p className="text-[#98A2B3] text-[12px]">{block.tagline}</p>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {block.metrics.map((m) => (
                    <span
                      key={m.label}
                      className="px-1.5 py-0.5 rounded bg-[#161B22] text-[#54E6CC] border border-[#252B32]"
                    >
                      {m.label}: {m.value}
                    </span>
                  ))}
                </div>
              </div>
            );

          case 'diagram': {
            const diagramText = block.lines.join('\n');
            return (
              <div
                key={idx}
                className="rounded border border-[#252B32] bg-[#0E1217] p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[#54E6CC] text-[11px] uppercase tracking-wider">
                    {block.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(diagramText, idx)}
                    className="text-[#7F8A99] hover:text-[#ECEFF4] inline-flex items-center gap-1 text-[11px]"
                    aria-label="Copy diagram output"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3 h-3 text-[#54E6CC]" /> copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[#D6DCE5] text-[11.5px] whitespace-pre-wrap overflow-x-auto">
                  {diagramText}
                </pre>
              </div>
            );
          }

          case 'metrics':
            return (
              <div key={idx} className="space-y-1">
                <div className="text-[#54E6CC] font-medium">{block.title}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {block.items.map((item) => (
                    <div
                      key={item.label}
                      className="border border-[#252B32] bg-[#0E1217] rounded px-2 py-1"
                    >
                      <span className="text-[#7F8A99] text-[11px] block">{item.label}</span>
                      <span className="text-[#ECEFF4]">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            );

          case 'contact-action':
            return (
              <div
                key={idx}
                className="rounded border border-[#54E6CC]/35 bg-[#54E6CC]/10 px-3 py-2 space-y-0.5"
              >
                <div className="text-[#54E6CC] font-semibold">{block.title}</div>
                <div className="text-[#D6DCE5] text-[12px]">{block.subtitle}</div>
              </div>
            );

          case 'error':
            return (
              <div key={idx} className="space-y-0.5 text-[#F87171]">
                <p>{block.message}</p>
                {block.suggestion && <p className="text-[#98A2B3] text-[12px]">{block.suggestion}</p>}
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
};
