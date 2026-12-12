import React from 'react';

interface SectionHeaderProps {
  index: string;
  slug: string;
  title: string;
  subtitle?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ index, slug, title, subtitle }) => {
  return (
    <div className="space-y-2 mb-8">
      <div className="inline-flex items-center gap-2.5 font-mono text-xs">
        <span className="px-1.5 py-0.5 rounded border border-[#252B32] bg-[#12161B] text-[#7F8A99]">
          {index}
        </span>
        <span className="text-[#54E6CC]">// {slug}</span>
      </div>
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#ECEFF4]">{title}</h2>
      {subtitle && <p className="text-sm sm:text-base text-[#98A2B3] max-w-2xl">{subtitle}</p>}
    </div>
  );
};
