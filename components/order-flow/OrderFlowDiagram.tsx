"use client";

import { useMemo } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  type Edge,
  type Node,
} from "reactflow";
import "reactflow/dist/style.css";

import { StageNode, type StageNodeData } from "./StageNode";
import {
  ORDER_EDGES,
  ORDER_STAGES,
  type FlowEdgeDef,
  type StageDef,
} from "./stages";

const COLUMN_WIDTH = 200;
const ROW_HEIGHT = 130;

const nodeTypes = { stage: StageNode };

export interface OrderFlowDiagramProps {
  /** Stage definitions; defaults to the canonical order lifecycle. */
  stages?: StageDef[];
  edges?: FlowEdgeDef[];
  /** Highlighted stage (single-order view / landing animation). */
  currentStage?: string | null;
  /** Per-stage order counts (owner dashboard). */
  counts?: Partial<Record<string, number>>;
  /** Ring-highlighted stage (dashboard selection). */
  selectedStage?: string | null;
  onNodeClick?: (stageId: string) => void;
  /** marketing: descriptions shown, ops: counts + clicks. */
  variant?: "marketing" | "operations";
  className?: string;
}

/**
 * One diagram, two consumers: the owner dashboard renders it live
 * (counts + onNodeClick) and the landing page renders it static with
 * sample data — per the architecture requirement, neither duplicates
 * the markup.
 */
export function OrderFlowDiagram({
  stages = ORDER_STAGES,
  edges = ORDER_EDGES,
  currentStage = null,
  counts,
  selectedStage = null,
  onNodeClick,
  variant = "operations",
  className,
}: OrderFlowDiagramProps) {
  const cancelSources = useMemo(
    () => new Set(edges.filter((e) => e.kind === "cancel").map((e) => e.from)),
    [edges],
  );
  const branchTargets = useMemo(
    () => new Set(edges.filter((e) => e.kind === "cancel").map((e) => e.to)),
    [edges],
  );

  const nodes: Node<StageNodeData>[] = useMemo(
    () =>
      stages.map((stage) => ({
        id: stage.id,
        type: "stage",
        position: {
          x: stage.column * COLUMN_WIDTH,
          y: stage.row * ROW_HEIGHT,
        },
        data: {
          label: stage.label,
          description: stage.description,
          accent: stage.accent,
          count: counts?.[stage.id],
          isCurrent: currentStage === stage.id,
          isSelected: selectedStage === stage.id,
          showDescription: variant === "marketing",
          clickable: Boolean(onNodeClick),
          hasCancelExit: cancelSources.has(stage.id),
          isBranch: branchTargets.has(stage.id),
        },
        draggable: false,
        connectable: false,
      })),
    [
      stages,
      counts,
      currentStage,
      selectedStage,
      variant,
      onNodeClick,
      cancelSources,
      branchTargets,
    ],
  );

  const flowEdges: Edge[] = useMemo(
    () =>
      edges.map((edge) => {
        const accent =
          stages.find((s) => s.id === edge.to)?.accent ?? "#94a3b8";
        const isCancel = edge.kind === "cancel";
        return {
          id: `${edge.from}->${edge.to}`,
          source: edge.from,
          target: edge.to,
          sourceHandle: isCancel ? "cancel" : undefined,
          animated: !isCancel && currentStage === edge.from,
          style: isCancel
            ? { stroke: "#f87171", strokeDasharray: "6 4", opacity: 0.45 }
            : { stroke: accent, strokeWidth: 2, opacity: 0.7 },
        };
      }),
    [edges, stages, currentStage],
  );

  return (
    <div className={className ?? "h-72 w-full"}>
      <ReactFlow
        nodes={nodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={
          onNodeClick ? (_event, node) => onNodeClick(node.id) : undefined
        }
        fitView
        fitViewOptions={{ padding: 0.15 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={Boolean(onNodeClick)}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        panOnDrag={false}
        preventScrolling={false}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
      </ReactFlow>
    </div>
  );
}
