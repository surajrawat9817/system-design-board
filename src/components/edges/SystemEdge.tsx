import {
  BaseEdge,
  EdgeLabelRenderer,
  Position,
  getSmoothStepPath,
  useViewport,
  type EdgeProps,
} from '@xyflow/react';
import { RotateCcw, Trash2, X } from 'lucide-react';
import { memo, useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { selectIsSingleSelection, useBoardStore } from '../../store/useBoardStore';
import type { ArchEdge, EdgeFlowType, SystemEdgeData } from '../../types/board';
import { EdgePortalContext } from './EdgePortalContext';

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
  off: {
    stroke: '#64748b',
    pillBg:
      'border-slate-200 bg-white/95 text-slate-700 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200',
    dotColor: '#64748b',
  },
};

const FLOW_OPTIONS: { value: EdgeFlowType; label: string }[] = [
  { value: 'sync', label: 'Sync' },
  { value: 'async', label: 'Async' },
  { value: 'replication', label: 'Replication' },
  { value: 'off', label: 'Off' },
];

function outwardVector(pos: Position): [number, number] {
  switch (pos) {
    case Position.Top:
      return [0, -1];
    case Position.Right:
      return [1, 0];
    case Position.Bottom:
      return [0, 1];
    case Position.Left:
      return [-1, 0];
  }
}

function buildSelfLoopPath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  sourcePosition: Position,
  targetPosition: Position,
  offsetX: number,
  offsetY: number
): { path: string; labelX: number; labelY: number } {
  // Sequence lifeline vertical self-call (same X spine, different Y steps)
  if (Math.abs(sourceX - targetX) < 36 && Math.abs(sourceY - targetY) > 12) {
    const dir = sourcePosition === Position.Left && targetPosition === Position.Left ? -1 : 1;
    const loopW = Math.max(36, 58 + offsetX * dir) * dir;
    const midY = (sourceY + targetY) / 2 + offsetY;
    const r = Math.min(10, Math.abs(targetY - sourceY) / 2);
    const signY = targetY >= sourceY ? 1 : -1;
    const outerX = sourceX + loopW;
    const path = [
      `M ${sourceX} ${sourceY}`,
      `L ${outerX - dir * r} ${sourceY}`,
      `Q ${outerX} ${sourceY} ${outerX} ${sourceY + signY * r}`,
      `L ${outerX} ${targetY - signY * r}`,
      `Q ${outerX} ${targetY} ${outerX - dir * r} ${targetY}`,
      `L ${targetX} ${targetY}`,
    ].join(' ');
    return { path, labelX: outerX, labelY: midY };
  }

  // Standard node self-loop (curves cleanly outside the box)
  const [ox1, oy1] = outwardVector(sourcePosition);
  const [ox2, oy2] = outwardVector(targetPosition);
  const spread = 76;
  let c1x = sourceX + ox1 * spread + offsetX;
  let c1y = sourceY + oy1 * spread + offsetY;
  let c2x = targetX + ox2 * spread + offsetX;
  let c2y = targetY + oy2 * spread + offsetY;

  // If handles are on opposite faces (e.g. top -> bottom), push loop outward to the right
  if (ox1 === -ox2 && oy1 === -oy2) {
    const push = ox1 === 0 ? [95 + offsetX, offsetY] : [offsetX, -95 + offsetY];
    c1x += push[0];
    c1y += push[1];
    c2x += push[0];
    c2y += push[1];
  }

  const path = `M ${sourceX} ${sourceY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${targetX} ${targetY}`;
  const labelX = 0.125 * sourceX + 0.375 * c1x + 0.375 * c2x + 0.125 * targetX;
  const labelY = 0.125 * sourceY + 0.375 * c1y + 0.375 * c2y + 0.125 * targetY;
  return { path, labelX, labelY };
}

function SelectedEdgeBar({
  id,
  labelX,
  labelY,
  edgeData,
  flowType,
  hasBend,
  onResetBend,
}: {
  id: string;
  labelX: number;
  labelY: number;
  edgeData: SystemEdgeData;
  flowType: EdgeFlowType;
  hasBend: boolean;
  onResetBend: () => void;
}) {
  const portalEl = useContext(EdgePortalContext);
  const { x: vx, y: vy, zoom } = useViewport();
  const updateEdgeData = useBoardStore((s) => s.updateEdgeData);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);

  if (!portalEl) return null;

  const screenX = labelX * zoom + vx;
  const screenY = Math.max(60, labelY * zoom + vy - 26);

  const handleSelectFlow = (ft: EdgeFlowType) => {
    if (ft === 'off') {
      updateEdgeData(id, { flowType: 'off', label: '', protocol: '' });
      return;
    }
    updateEdgeData(id, { flowType: ft });
  };

  return createPortal(
    <div
      style={{
        left: screenX,
        top: screenY,
        transform: 'translate(-50%, -100%)',
      }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="nodrag nopan pointer-events-auto absolute flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white px-2.5 py-1.5 text-xs shadow-2xl ring-1 ring-slate-900/10 dark:border-slate-600 dark:bg-slate-900 dark:ring-white/10"
    >
      <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
        {FLOW_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => handleSelectFlow(opt.value)}
            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
              flowType === opt.value
                ? opt.value === 'off'
                  ? 'bg-white text-slate-800 shadow-2xs dark:bg-slate-700 dark:text-slate-100'
                  : 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-700 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
            title={
              opt.value === 'off'
                ? 'Turn off flow animation & clear labels'
                : `Set flow to ${opt.label}`
            }
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="relative flex items-center">
        <input
          value={edgeData.label ?? ''}
          onChange={(e) => updateEdgeData(id, { label: e.target.value })}
          placeholder="Label..."
          className="w-24 rounded-lg border border-slate-200 bg-slate-50 py-0.5 pl-2 pr-5 text-[11px] text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        {edgeData.label && (
          <button
            type="button"
            onClick={() => updateEdgeData(id, { label: '' })}
            className="absolute right-1 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            title="Clear label"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        )}
      </div>

      <input
        value={edgeData.protocol ?? ''}
        onChange={(e) => updateEdgeData(id, { protocol: e.target.value })}
        placeholder="Protocol"
        className="w-18 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      />

      {hasBend && (
        <button
          type="button"
          onClick={onResetBend}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
          title="Reset line position"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}

      <button
        type="button"
        onClick={deleteSelected}
        className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
        title="Delete connector"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>

      {/* Subtle downward pointer anchored toward the line */}
      <div className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 border-x-[6px] border-t-[6px] border-x-transparent border-t-white drop-shadow-xs dark:border-t-slate-900" />
    </div>,
    portalEl
  );
}

export const SystemEdge = memo(function SystemEdge({
  id,
  source,
  target,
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
  const { zoom } = useViewport();
  const updateEdgeData = useBoardStore((s) => s.updateEdgeData);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const selectOnlyEdge = useBoardStore((s) => s.selectOnlyEdge);
  const editingEdgeId = useBoardStore((s) => s.editingEdgeId);
  const isSingleSelected = useBoardStore(selectIsSingleSelection);

  const edgeData = (data as SystemEdgeData | undefined) ?? { flowType: 'sync' };
  const flowType: EdgeFlowType = edgeData.flowType ?? 'sync';
  const cfg = FLOW_CONFIG[flowType] ?? FLOW_CONFIG.sync;

  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    baseX: number;
    baseY: number;
    moved: boolean;
  } | null>(null);

  const savedOffsetX = edgeData.offsetX ?? 0;
  const savedOffsetY = edgeData.offsetY ?? 0;
  const effOffsetX = dragOffset ? dragOffset.x : savedOffsetX;
  const effOffsetY = dragOffset ? dragOffset.y : savedOffsetY;
  const isSelfLoop = source === target;

  let edgePath = '';
  let labelX = 0;
  let labelY = 0;

  if (isSelfLoop) {
    const loop = buildSelfLoopPath(
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourcePosition,
      targetPosition,
      effOffsetX,
      effOffsetY
    );
    edgePath = loop.path;
    labelX = loop.labelX;
    labelY = loop.labelY;
  } else if (effOffsetX !== 0 || effOffsetY !== 0) {
    // Smooth draggable Bezier curve passing directly through the dragged midpoint
    const midX = (sourceX + targetX) / 2 + effOffsetX;
    const midY = (sourceY + targetY) / 2 + effOffsetY;
    const ctrlX = 2 * midX - 0.5 * (sourceX + targetX);
    const ctrlY = 2 * midY - 0.5 * (sourceY + targetY);
    edgePath = `M ${sourceX} ${sourceY} Q ${ctrlX} ${ctrlY} ${targetX} ${targetY}`;
    labelX = midX;
    labelY = midY;
  } else {
    const [smoothPath, lx, ly] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 14,
    });
    edgePath = smoothPath;
    labelX = lx;
    labelY = ly;
  }

  const startLineDrag = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      baseX: savedOffsetX,
      baseY: savedOffsetY,
      moved: false,
    };
  };

  const moveLineDrag = (e: React.PointerEvent) => {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = (e.clientX - start.clientX) / zoom;
    const dy = (e.clientY - start.clientY) / zoom;
    if (!start.moved && Math.hypot(dx, dy) < 3) return;
    start.moved = true;
    setDragOffset({ x: start.baseX + dx, y: start.baseY + dy });
  };

  const endLineDrag = (e: React.PointerEvent) => {
    const start = dragStartRef.current;
    if (!start) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;

    if (start.moved) {
      const dx = (e.clientX - start.clientX) / zoom;
      const dy = (e.clientY - start.clientY) / zoom;
      commitHistory();
      updateEdgeData(id, {
        offsetX: Math.round(start.baseX + dx),
        offsetY: Math.round(start.baseY + dy),
      });
    } else {
      selectOnlyEdge(id, false);
    }
    setDragOffset(null);
  };

  const resetBend = () => {
    commitHistory();
    updateEdgeData(id, { offsetX: 0, offsetY: 0 });
  };

  const displayLabel = [edgeData.label, edgeData.protocol].filter(Boolean).join(' · ');

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        interactionWidth={22}
        className={
          flowType === 'async'
            ? 'edge-dash-animated'
            : flowType === 'replication'
              ? 'edge-sync-animated'
              : ''
        }
        style={{
          stroke: cfg.stroke,
          strokeWidth: selected ? 2.8 : 1.9,
          strokeDasharray:
            flowType === 'async' ? '7 5' : flowType === 'replication' ? '3 5' : undefined,
        }}
      />

      {/* Smooth draggable hit path directly along the line */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={18}
        onPointerDown={startLineDrag}
        onPointerMove={moveLineDrag}
        onPointerUp={endLineDrag}
        onPointerCancel={endLineDrag}
        onDoubleClick={(e) => {
          e.stopPropagation();
          selectOnlyEdge(id, true);
        }}
        className="nodrag nopan cursor-grab active:cursor-grabbing"
      />

      {/* Smooth moving traffic packet dot on Sync connectors */}
      {flowType === 'sync' && (
        <circle r={selected ? 3.8 : 3} fill={cfg.dotColor} className="pointer-events-none">
          <animateMotion dur="1.9s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}

      {(displayLabel || selected) && (
        <EdgeLabelRenderer>
          {/* Draggable Midpoint Pill / Grip directly on the line */}
          {displayLabel ? (
            <div
              style={{
                transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              }}
              onPointerDown={startLineDrag}
              onPointerMove={moveLineDrag}
              onPointerUp={endLineDrag}
              onPointerCancel={endLineDrag}
              onDoubleClick={(e) => {
                e.stopPropagation();
                selectOnlyEdge(id, true);
              }}
              title="Drag to move · Double-click to edit flow & label"
              className={`nodrag nopan pointer-events-auto absolute cursor-grab rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-2xs transition active:cursor-grabbing ${
                cfg.pillBg
              } ${selected ? 'ring-2 ring-indigo-500/60' : ''}`}
            >
              {displayLabel}
            </div>
          ) : (
            selected && isSingleSelected && (
              <div
                style={{
                  transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                }}
                onPointerDown={startLineDrag}
                onPointerMove={moveLineDrag}
                onPointerUp={endLineDrag}
                onPointerCancel={endLineDrag}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  selectOnlyEdge(id, true);
                }}
                title="Drag to move · Double-click to edit flow & label"
                className="nodrag nopan pointer-events-auto absolute h-3.5 w-3.5 cursor-grab rounded-full border-2 border-white bg-indigo-600 shadow-md active:cursor-grabbing dark:border-slate-900"
              />
            )
          )}
        </EdgeLabelRenderer>
      )}

      {selected && isSingleSelected && editingEdgeId === id && !dragOffset && (
        <SelectedEdgeBar
          id={id}
          labelX={labelX}
          labelY={labelY}
          edgeData={edgeData}
          flowType={flowType}
          hasBend={savedOffsetX !== 0 || savedOffsetY !== 0}
          onResetBend={resetBend}
        />
      )}
    </>
  );
});
