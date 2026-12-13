import { Handle, NodeResizer, NodeToolbar, Position, type NodeProps } from '@xyflow/react';
import { Copy, RotateCw, Trash2 } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { selectIsSingleSelection, useBoardStore } from '../../store/useBoardStore';
import type { ArchNode, FlowNodeData, FlowShape, NoteAccent } from '../../types/board';

const ACCENT_MAP: Record<
  NoteAccent,
  { fill: string; stroke: string; badge: string; ring: string }
> = {
  indigo: {
    fill: 'fill-indigo-50/95 dark:fill-indigo-950/60',
    stroke: 'stroke-indigo-500/75 dark:stroke-indigo-400/75',
    badge: 'border-indigo-400/60 bg-indigo-50/90 text-indigo-900 dark:border-indigo-400/45 dark:bg-indigo-950/60 dark:text-indigo-100',
    ring: 'ring-2 ring-indigo-500/60',
  },
  emerald: {
    fill: 'fill-emerald-50/95 dark:fill-emerald-950/60',
    stroke: 'stroke-emerald-500/75 dark:stroke-emerald-400/75',
    badge: 'border-emerald-400/60 bg-emerald-50/90 text-emerald-900 dark:border-emerald-400/45 dark:bg-emerald-950/60 dark:text-emerald-100',
    ring: 'ring-2 ring-emerald-500/60',
  },
  amber: {
    fill: 'fill-amber-50/95 dark:fill-amber-950/60',
    stroke: 'stroke-amber-500/75 dark:stroke-amber-400/75',
    badge: 'border-amber-400/60 bg-amber-50/90 text-amber-900 dark:border-amber-400/45 dark:bg-amber-950/60 dark:text-amber-100',
    ring: 'ring-2 ring-amber-500/60',
  },
  rose: {
    fill: 'fill-rose-50/95 dark:fill-rose-950/60',
    stroke: 'stroke-rose-500/75 dark:stroke-rose-400/75',
    badge: 'border-rose-400/60 bg-rose-50/90 text-rose-900 dark:border-rose-400/45 dark:bg-rose-950/60 dark:text-rose-100',
    ring: 'ring-2 ring-rose-500/60',
  },
  slate: {
    fill: 'fill-white dark:fill-slate-900',
    stroke: 'stroke-slate-400/80 dark:stroke-slate-500/80',
    badge: 'border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100',
    ring: 'ring-2 ring-slate-500/50',
  },
};

const SHAPE_OPTIONS: { value: FlowShape; label: string }[] = [
  { value: 'start', label: 'Pill' },
  { value: 'process', label: 'Box' },
  { value: 'decision', label: 'Diamond' },
  { value: 'data', label: 'I/O' },
  { value: 'subprocess', label: 'Sub' },
];

export const FlowNode = memo(function FlowNode({
  id,
  data,
  selected,
}: NodeProps<ArchNode>) {
  const flowData = data as FlowNodeData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const addSelfLoopEdge = useBoardStore((s) => s.addSelfLoopEdge);
  const duplicateSelected = useBoardStore((s) => s.duplicateSelected);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const isSingleSelected = useBoardStore(selectIsSingleSelection);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(flowData.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    setDraft(flowData.label);
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && trimmed !== flowData.label) {
      commitHistory();
      updateNodeData(id, { label: trimmed });
    } else {
      setDraft(flowData.label);
    }
  };

  const shape = flowData.shape ?? 'process';
  const accent = ACCENT_MAP[flowData.accent ?? 'indigo'];
  const handleClass =
    '!bg-white dark:!bg-slate-900 !border-indigo-500 dark:!border-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150';

  const labelContent = editing ? (
    <input
      ref={inputRef}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        if (e.key === 'Escape') {
          setDraft(flowData.label);
          setEditing(false);
        }
      }}
      className="nodrag w-full max-w-[85%] rounded border border-indigo-500 bg-white/95 px-2 py-0.5 text-center text-xs font-semibold text-slate-900 outline-none dark:bg-slate-800 dark:text-slate-100"
    />
  ) : (
    <div onDoubleClick={startEditing} title="Double-click to edit" className="text-center">
      <div className="text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
        {flowData.label}
      </div>
      {flowData.subtitle && shape !== 'decision' && (
        <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
          {flowData.subtitle}
        </div>
      )}
    </div>
  );

  return (
    <div className="group relative flex h-full w-full min-w-[140px] min-h-[54px] items-center justify-center select-none">
      <NodeResizer
        isVisible={selected && !editing}
        minWidth={130}
        minHeight={54}
        lineClassName="!border-indigo-500/70"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white dark:!border-slate-900"
      />
      <NodeToolbar
        isVisible={selected && isSingleSelected && !editing}
        position={Position.Top}
        offset={8}
        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
      >
        <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
          {SHAPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateNodeData(id, { shape: opt.value })}
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition ${
                shape === opt.value
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-700 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
        {(['indigo', 'emerald', 'amber', 'rose', 'slate'] as NoteAccent[]).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => updateNodeData(id, { accent: c })}
            className={`h-3.5 w-3.5 rounded-full border ${
              c === 'indigo'
                ? 'bg-indigo-400'
                : c === 'emerald'
                  ? 'bg-emerald-400'
                  : c === 'amber'
                    ? 'bg-amber-400'
                    : c === 'rose'
                      ? 'bg-rose-400'
                      : 'bg-slate-400'
            } ${flowData.accent === c ? 'ring-2 ring-indigo-500 ring-offset-1' : 'border-black/15'}`}
            title={`Color: ${c}`}
          />
        ))}
        <div className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
        <button
          type="button"
          onClick={() => addSelfLoopEdge(id, 'right', 'bottom')}
          className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          title="Add self-connect loop"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={duplicateSelected}
          className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          title="Duplicate"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={deleteSelected}
          className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </NodeToolbar>

      <Handle id="top" type="source" position={Position.Top} className={handleClass} />
      <Handle id="right" type="source" position={Position.Right} className={handleClass} />
      <Handle id="bottom" type="source" position={Position.Bottom} className={handleClass} />
      <Handle id="left" type="source" position={Position.Left} className={handleClass} />

      {shape === 'decision' ? (
        <div className="relative flex h-full w-full items-center justify-center px-6">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-xs"
          >
            <polygon
              points="50,2 98,50 50,98 2,50"
              strokeWidth={selected ? 3 : 2}
              className={`${accent.fill} ${accent.stroke}`}
            />
          </svg>
          <div className="relative z-10 max-w-[78%]">{labelContent}</div>
        </div>
      ) : shape === 'data' ? (
        <div className="relative flex h-full w-full items-center justify-center px-6">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-xs"
          >
            <polygon
              points="14,2 98,2 86,98 2,98"
              strokeWidth={selected ? 3 : 2}
              className={`${accent.fill} ${accent.stroke}`}
            />
          </svg>
          <div className="relative z-10 max-w-[82%]">{labelContent}</div>
        </div>
      ) : shape === 'subprocess' ? (
        <div
          className={`flex h-full w-full items-center justify-center rounded-xl border-2 px-5 shadow-xs ${
            accent.badge
          } ${selected ? accent.ring : ''}`}
        >
          <div className="pointer-events-none absolute inset-y-0 left-2.5 w-px bg-current opacity-30" />
          <div className="pointer-events-none absolute inset-y-0 right-2.5 w-px bg-current opacity-30" />
          {labelContent}
        </div>
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center border-2 px-4 shadow-xs ${
            shape === 'start' ? 'rounded-full' : 'rounded-xl'
          } ${accent.badge} ${selected ? accent.ring : ''}`}
        >
          {labelContent}
        </div>
      )}
    </div>
  );
});
