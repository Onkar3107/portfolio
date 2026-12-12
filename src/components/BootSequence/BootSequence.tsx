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
      className="fixed bottom-4 right-4 z-50 w-72 rounded-lg border border-[#2B333D] bg-[#12161B]/95 p-3 shadow-2xl font-mono text-[11.5px]"
    >
      <div className="flex items-center justify-between mb-2 text-[#7F8A99]">
        <span>systemd-init</span>
        <button
          type="button"
          onClick={skipBoot}
          className="inline-flex items-center gap-1 text-[11px] text-[#98A2B3] hover:text-[#54E6CC] cursor-pointer"
        >
          skip <X className="w-3 h-3" />
        </button>
      </div>
      <div className="space-y-1">
        {BOOT_LINES.map((line) => (
          <div key={line} className="flex items-center gap-2">
            <span className="text-[#54E6CC]">[ OK ]</span>
            <span className="text-[#D6DCE5] truncate">{line}</span>
          </div>
        ))}
      </div>
    </aside>
  );
};
