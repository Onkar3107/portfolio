import React from 'react';
import { X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const BOOT_LINES = [
  'Loading onkar@wce',
  'Initializing developer profile',
  'Loading project index',
  'Workspace ready',
];

export const BootSequence: React.FC = () => {
  const { bootComplete, skipBoot } = usePortfolio();

  if (bootComplete) return null;

  return (
    <aside
      aria-label="Workspace initialization sequence"
      className="fixed bottom-4 right-4 z-50 w-72 rounded-lg border border-[#273452] bg-[#101626]/95 p-3 shadow-2xl font-mono text-[11.5px]"
    >
      <div className="flex items-center justify-between mb-2 text-[#7E8CAD]">
        <span>systemd-init</span>
        <button
          type="button"
          onClick={skipBoot}
          className="inline-flex items-center gap-1 text-[11px] text-[#9AA7C7] hover:text-[#7AA2F7] cursor-pointer"
        >
          skip <X className="w-3 h-3" />
        </button>
      </div>
      <div className="space-y-1">
        {BOOT_LINES.map((line) => (
          <div key={line} className="flex items-center gap-2">
            <span className="text-[#7AA2F7]">[ OK ]</span>
            <span className="text-[#D5DEF0] truncate">{line}</span>
          </div>
        ))}
      </div>
    </aside>
  );
};
