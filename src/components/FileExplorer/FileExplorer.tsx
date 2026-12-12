import React from 'react';
import { FileText, Folder, FolderOpen, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { getExplorerTree, type ExplorerTreeItem } from '../../terminal/virtualFs';

export const FileExplorer: React.FC = () => {
  const { fileExplorerOpen, setFileExplorerOpen, openExplorerTarget, cwd, selectedProjectId } =
    usePortfolio();

  if (!fileExplorerOpen) return null;

  const tree = getExplorerTree();

  const renderNode = (node: ExplorerTreeItem) => {
    const isSelected =
      (node.projectSlug && node.projectSlug === selectedProjectId) || cwd === node.path;

    if (node.kind === 'dir') {
      return (
        <div key={node.path} className="space-y-0.5">
          <div
            className="flex items-center gap-2 px-2 py-1 font-mono text-xs text-[#7AA2F7]"
            style={{ paddingLeft: `${node.depth * 14 + 8}px` }}
          >
            <FolderOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{node.name}</span>
          </div>
          {node.children?.map(renderNode)}
        </div>
      );
    }

    return (
      <button
        key={node.path}
        type="button"
        onClick={() => {
          openExplorerTarget({
            path: node.path,
            section: node.section,
            projectSlug: node.projectSlug,
          });
          setFileExplorerOpen(false);
        }}
        className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded font-mono text-xs transition cursor-pointer ${
          isSelected
            ? 'bg-[#7AA2F7]/15 text-[#7AA2F7]'
            : 'text-[#B4C0DB] hover:bg-[#191F27] hover:text-[#E6EDF7]'
        }`}
        style={{ paddingLeft: `${node.depth * 14 + 8}px` }}
      >
        <FileText className="w-3.5 h-3.5 text-[#7E8CAD] shrink-0" aria-hidden="true" />
        <span className="truncate">{node.name}</span>
      </button>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Virtual workspace file explorer"
      className="fixed inset-0 z-50 bg-black/50 flex justify-start"
      onClick={() => setFileExplorerOpen(false)}
    >
      <aside
        className="w-72 max-w-[85vw] h-full border-r border-[#1F2940] bg-[#0C1222] p-4 flex flex-col gap-3 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1F2940] pb-2.5">
          <div className="flex items-center gap-2 font-mono text-xs text-[#E6EDF7]">
            <Folder className="w-4 h-4 text-[#7AA2F7]" aria-hidden="true" />
            <span>~/onkar (virtual tree)</span>
          </div>
          <button
            type="button"
            onClick={() => setFileExplorerOpen(false)}
            aria-label="Close file explorer"
            className="p-1 rounded text-[#7E8CAD] hover:text-[#E6EDF7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 overflow-y-auto space-y-0.5">
          {tree.map(renderNode)}
        </div>

        <p className="font-mono text-[10.5px] text-[#6C7685] border-t border-[#1F2940] pt-2">
          Virtual representation of portfolio content. Click any file to inspect.
        </p>
      </aside>
    </div>
  );
};
