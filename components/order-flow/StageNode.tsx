"use client";

import { Handle, Position, type NodeProps } from "reactflow";

export interface StageNodeData {
  label: string;
  description?: string;
  accent: string;
  count?: number;
  isCurrent: boolean;
  isSelected: boolean;
  showDescription: boolean;
  clickable: boolean;
  hasCancelExit: boolean;
  isBranch: boolean;
}

export function StageNode({ data }: NodeProps<StageNodeData>) {
  const {
    label,
    description,
    accent,
    count,
    isCurrent,
    isSelected,
    showDescription,
    clickable,
    hasCancelExit,
    isBranch,
  } = data;

  return (
    <div
      className={`relative rounded-xl border-2 px-4 py-2.5 min-w-36 text-center shadow-sm transition-all duration-300 ${
        clickable ? "cursor-pointer hover:shadow-md hover:-translate-y-0.5" : ""
      }`}
      style={{
        borderColor: accent,
        background: isCurrent ? accent : "var(--node-bg, #ffffff)",
        color: isCurrent ? "#ffffff" : "var(--node-fg, #1f2937)",
        boxShadow: isSelected
          ? `0 0 0 3px ${accent}55, 0 4px 12px ${accent}33`
          : undefined,
      }}
    >
      {typeof count === "number" && count > 0 && (
        <span
          className="absolute -top-2.5 -right-2.5 min-w-6 h-6 px-1.5 rounded-full text-xs font-bold text-white flex items-center justify-center"
          style={{ background: accent }}
        >
          {count}
        </span>
      )}
      <div className="text-sm font-semibold leading-tight">{label}</div>
      {showDescription && description && (
        <div
          className="text-[11px] mt-0.5 leading-tight"
          style={{ opacity: isCurrent ? 0.9 : 0.6 }}
        >
          {description}
        </div>
      )}
      {isCurrent && (
        <span
          className="absolute inset-0 rounded-xl animate-ping pointer-events-none"
          style={{ background: `${accent}30` }}
        />
      )}

      {isBranch ? (
        <Handle type="target" position={Position.Top} className="!opacity-0" />
      ) : (
        <>
          <Handle type="target" position={Position.Left} className="!opacity-0" />
          <Handle type="source" position={Position.Right} className="!opacity-0" />
          {hasCancelExit && (
            <Handle
              id="cancel"
              type="source"
              position={Position.Bottom}
              className="!opacity-0"
            />
          )}
        </>
      )}
    </div>
  );
}
