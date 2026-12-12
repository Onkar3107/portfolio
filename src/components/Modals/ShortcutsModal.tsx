import React from 'react';
import { Keyboard, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const SHORTCUTS = [
  { keys: 'Ctrl + K', desc: 'Open or close searchable command palette' },
  { keys: 'Ctrl + `', desc: 'Toggle floating interactive terminal' },
  { keys: 'Tab', desc: 'Autocomplete commands and virtual file paths' },
  { keys: 'Up / Down', desc: 'Navigate terminal command history' },
  { keys: 'Ctrl + L', desc: 'Clear terminal output' },
  { keys: 'Ctrl + C', desc: 'Cancel current terminal input' },
  { keys: 'Escape', desc: 'Close overlays, explorer, or expanded terminal' },
];

export const ShortcutsModal: React.FC = () => {
  const { shortcutsHelpOpen, setShortcutsHelpOpen } = usePortfolio();

  if (!shortcutsHelpOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts reference"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setShortcutsHelpOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-lg border border-[#2F3742] bg-[#12161B] p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#252B32] pb-2.5">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#54E6CC] uppercase tracking-wider">
            <Keyboard className="w-4 h-4" aria-hidden="true" />
            <span>Workspace Shortcuts</span>
          </div>
          <button
            type="button"
            onClick={() => setShortcutsHelpOpen(false)}
            aria-label="Close shortcuts dialog"
            className="p-1 rounded text-[#7F8A99] hover:text-[#ECEFF4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="space-y-2.5 text-xs">
          {SHORTCUTS.map((s) => (
            <li key={s.keys} className="flex items-center justify-between gap-3">
              <span className="text-[#B8C0CC]">{s.desc}</span>
              <kbd className="font-mono px-2 py-0.5 rounded border border-[#252B32] bg-[#0B0D0F] text-[#54E6CC] shrink-0">
                {s.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
