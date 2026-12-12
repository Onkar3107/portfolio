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
                ? 'text-[#7AA2F7] font-medium'
                : block.tone === 'success'
                  ? 'text-emerald-400'
                  : block.tone === 'warning'
                    ? 'text-[#FBBF24]'
                    : block.tone === 'muted'
                      ? 'text-[#7E8CAD]'
                      : 'text-[#D5DEF0]';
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
                className="overflow-x-auto whitespace-pre text-[12px] leading-[1.45] text-[#D5DEF0]"
              >
                {block.text}
              </pre>
            );

          case 'list':
            return (
              <div key={idx} className="space-y-1">
                {block.title && <div className="text-[#7AA2F7] font-medium">{block.title}</div>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 pl-1">
                  {block.items.map((item, itemIdx) => (
                    <span
                      key={itemIdx}
                      className={item.endsWith('/') ? 'text-[#7AA2F7]' : 'text-[#D5DEF0]'}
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
                {block.title && <div className="text-[#7AA2F7] font-medium">{block.title}</div>}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#1F2940] text-[#7E8CAD] text-[11px] uppercase tracking-wider">
                        {block.headers.map((h) => (
                          <th key={h} className="py-1 pr-4 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-[#1A2338]/70 last:border-b-0">
                          <td className="py-1 pr-4 text-[#E6EDF7] whitespace-nowrap align-top">
                            <button
                              type="button"
                              onClick={() => onQuickCommand(row[0])}
                              className="text-left hover:text-[#7AA2F7] transition-colors cursor-pointer"
                              title={`Run "${row[0]}"`}
                            >
                              {row[0]}
                            </button>
                          </td>
                          <td className="py-1 text-[#9AA7C7] align-top">{row[1]}</td>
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
                {block.title && <div className="text-[#7AA2F7] font-medium">{block.title}</div>}
                <div className="space-y-1 pl-1">
                  {block.links.map((link) => (
                    <div key={link.label} className="flex flex-wrap items-center gap-2">
                      <span className="text-[#7E8CAD] w-20">{link.label}:</span>
                      {link.action === 'resume' ? (
                        <button
                          type="button"
                          onClick={onResumeClick}
                          className="text-[#7AA2F7] hover:underline cursor-pointer"
                        >
                          {link.value}
                        </button>
                      ) : link.href ? (
                        <a
                          href={link.href}
                          target={link.href.startsWith('http') ? '_blank' : undefined}
                          rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="text-[#7AA2F7] hover:underline inline-flex items-center gap-1"
                        >
                          {link.value}
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[#E6EDF7]">{link.value}</span>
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
                className="rounded border border-[#1F2940] bg-[#0C1222] p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#E6EDF7] font-semibold">{block.name}</span>
                  <button
                    type="button"
                    onClick={() => onQuickCommand(`inspect ${block.slug}`)}
                    className="text-[11px] px-2 py-0.5 rounded border border-[#7AA2F7]/40 text-[#7AA2F7] hover:bg-[#7AA2F7]/10 transition-colors cursor-pointer"
                  >
                    inspect {block.slug}
                  </button>
                </div>
                <p className="text-[#9AA7C7] text-[12px]">{block.tagline}</p>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {block.metrics.map((m) => (
                    <span
                      key={m.label}
                      className="px-1.5 py-0.5 rounded bg-[#151D33] text-[#7AA2F7] border border-[#1F2940]"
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
                className="rounded border border-[#1F2940] bg-[#0C1222] p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[#7AA2F7] text-[11px] uppercase tracking-wider">
                    {block.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(diagramText, idx)}
                    className="text-[#7E8CAD] hover:text-[#E6EDF7] inline-flex items-center gap-1 text-[11px]"
                    aria-label="Copy diagram output"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3 h-3 text-[#7AA2F7]" /> copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[#D5DEF0] text-[11.5px] whitespace-pre-wrap overflow-x-auto">
                  {diagramText}
                </pre>
              </div>
            );
          }

          case 'metrics':
            return (
              <div key={idx} className="space-y-1">
                <div className="text-[#7AA2F7] font-medium">{block.title}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {block.items.map((item) => (
                    <div
                      key={item.label}
                      className="border border-[#1F2940] bg-[#0C1222] rounded px-2 py-1"
                    >
                      <span className="text-[#7E8CAD] text-[11px] block">{item.label}</span>
                      <span className="text-[#E6EDF7]">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            );

          case 'contact-action':
            return (
              <div
                key={idx}
                className="rounded border border-[#7AA2F7]/35 bg-[#7AA2F7]/10 px-3 py-2 space-y-0.5"
              >
                <div className="text-[#7AA2F7] font-semibold">{block.title}</div>
                <div className="text-[#D5DEF0] text-[12px]">{block.subtitle}</div>
              </div>
            );

          case 'error':
            return (
              <div key={idx} className="space-y-0.5 text-[#F87171]">
                <p>{block.message}</p>
                {block.suggestion && <p className="text-[#9AA7C7] text-[12px]">{block.suggestion}</p>}
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
};
