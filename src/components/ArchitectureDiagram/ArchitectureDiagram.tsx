import React, { useState } from 'react';
import type { DiagramEdge, DiagramNode } from '../../types/portfolio';

interface ArchitectureDiagramProps {
  summary: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

const LAYER_COLORS: Record<DiagramNode['layer'], { border: string; badge: string }> = {
  client: { border: '#60A5FA', badge: 'CLIENT' },
  api: { border: '#7AA2F7', badge: 'API / CORE' },
  async: { border: '#FBBF24', badge: 'ASYNC / CACHE' },
  data: { border: '#A78BFA', badge: 'STORAGE' },
  ai: { border: '#34D399', badge: 'AI / RAG' },
};

const NODE_WIDTH = 136;
const NODE_HEIGHT = 56;

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  summary,
  nodes,
  edges,
}) => {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '');
  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#B4C0DB] leading-relaxed">{summary}</p>

      <div className="rounded-lg border border-[#1F2940] bg-[#0A0E1A] p-3 overflow-x-auto">
        <svg
          viewBox="0 0 740 255"
          className="w-full min-w-[620px] h-auto select-none"
          role="img"
          aria-label="Interactive system architecture diagram"
        >
          <defs>
            <marker
              id="arch-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 8 3.5, 0 7" fill="#7AA2F7" />
            </marker>
            <marker
              id="arch-arrow-dashed"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 8 3.5, 0 7" fill="#FBBF24" />
            </marker>
          </defs>

          {/* Edges */}
          {edges.map((edge, idx) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const x1 = fromNode.x + NODE_WIDTH / 2;
            const y1 = fromNode.y + NODE_HEIGHT / 2;
            const x2 = toNode.x + NODE_WIDTH / 2;
            const y2 = toNode.y + NODE_HEIGHT / 2;

            // Offset slightly so arrows terminate near box boundaries
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;

            const startX = x1 + ux * 46;
            const startY = y1 + uy * 26;
            const endX = x2 - ux * 54;
            const endY = y2 - uy * 28;

            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2 - 7;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  stroke={edge.dashed ? '#FBBF24' : '#7AA2F7'}
                  strokeOpacity={0.65}
                  strokeWidth={1.6}
                  strokeDasharray={edge.dashed ? '5 4' : undefined}
                  markerEnd={edge.dashed ? 'url(#arch-arrow-dashed)' : 'url(#arch-arrow)'}
                />
                <text
                  x={midX}
                  y={midY}
                  textAnchor="middle"
                  fill="#9AA7C7"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Clickable Nodes */}
          {nodes.map((node) => {
            const isSelected = node.id === selectedNode?.id;
            const style = LAYER_COLORS[node.layer];
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Inspect ${node.label} component`}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  width={NODE_WIDTH}
                  height={NODE_HEIGHT}
                  rx={6}
                  fill={isSelected ? '#171E26' : '#101626'}
                  stroke={isSelected ? '#7AA2F7' : style.border}
                  strokeWidth={isSelected ? 2 : 1.2}
                />
                <text
                  x={10}
                  y={21}
                  fill="#E6EDF7"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={10}
                  y={40}
                  fill="#8B95A5"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.role.slice(0, 20)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Inspector Card */}
      {selectedNode && (
        <div className="rounded-lg border border-[#1F2940] bg-[#0C1222] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[#161C24] border border-[#1F2940] text-[#7AA2F7]">
                {LAYER_COLORS[selectedNode.layer].badge}
              </span>
              <span className="font-semibold text-sm text-[#E6EDF7]">{selectedNode.label}</span>
              <span className="font-mono text-xs text-[#7E8CAD]">({selectedNode.role})</span>
            </div>
            <p className="text-xs sm:text-sm text-[#B4C0DB]">{selectedNode.detail}</p>
          </div>
          <span className="font-mono text-[11px] text-[#6C7685] shrink-0">
            Click any node to inspect
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-[#7E8CAD]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#7AA2F7]" aria-hidden="true" />
          Synchronous / Direct Flow
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t border-dashed border-[#FBBF24]" aria-hidden="true" />
          Asynchronous / Queue / Cache Path
        </span>
      </div>
    </div>
  );
};
