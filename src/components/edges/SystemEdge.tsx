import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from '@xyflow/react';
import { memo } from 'react';
import type { ArchEdge, EdgeFlowType, SystemEdgeData } from '../../types/board';

const FLOW_CONFIG: Record<
  EdgeFlowType,
  { stroke: string; pillBg: string; dotColor: string }
> = {
  sync: {
    stroke: '#6366f1',
    pillBg:
      'border-indigo-200 bg-white/95 text-indigo-700 dark:border-indigo-500/40 dark:bg-slate-900/95 dark:text-indigo-300',
    dotColor: '#4f46e5',
  },
  async: {
    stroke: '#9333ea',
    pillBg:
      'border-purple-200 bg-white/95 text-purple-700 dark:border-purple-500/40 dark:bg-slate-900/95 dark:text-purple-300',
    dotColor: '#9333ea',
  },
  replication: {
    stroke: '#10b981',
    pillBg:
      'border-emerald-200 bg-white/95 text-emerald-700 dark:border-emerald-500/40 dark:bg-slate-900/95 dark:text-emerald-300',
    dotColor: '#10b981',
  },
};

export const SystemEdge = memo(function SystemEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  markerEnd,
}: EdgeProps<ArchEdge>) {
  const edgeData = (data as SystemEdgeData | undefined) ?? { flowType: 'sync' };
  const flowType: EdgeFlowType = edgeData.flowType ?? 'sync';
  const cfg = FLOW_CONFIG[flowType];

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 14,
  });

  const displayLabel = [edgeData.label, edgeData.protocol].filter(Boolean).join(' · ');

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        className={
          flowType === 'async'
            ? 'edge-dash-animated'
            : flowType === 'replication'
              ? 'edge-sync-animated'
              : ''
        }
        style={{
          stroke: cfg.stroke,
          strokeWidth: selected ? 2.6 : 1.9,
          strokeDasharray:
            flowType === 'async' ? '7 5' : flowType === 'replication' ? '3 5' : undefined,
        }}
      />

      {/* Smooth moving traffic packet dot on Sync connectors */}
      {flowType === 'sync' && (
        <circle r={selected ? 3.8 : 3} fill={cfg.dotColor} className="pointer-events-none">
          <animateMotion dur="1.9s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}

      {displayLabel && (
        <EdgeLabelRenderer>
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
            className={`nodrag nopan pointer-events-auto absolute rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-2xs transition ${
              cfg.pillBg
            } ${selected ? 'ring-2 ring-indigo-500/60' : ''}`}
          >
            {displayLabel}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});
