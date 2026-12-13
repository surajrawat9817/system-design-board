import {
  Handle,
  NodeResizer,
  NodeToolbar,
  Position,
  useUpdateNodeInternals,
  type NodeProps,
} from '@xyflow/react';
import { Copy, Plus, RotateCw, Trash2 } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { selectIsSingleSelection, useBoardStore } from '../../store/useBoardStore';
import type { ArchNode, NoteAccent, SequenceLifelineData } from '../../types/board';

const HEADER_ACCENTS: Record<NoteAccent, string> = {
  indigo: 'border-indigo-500/60 bg-indigo-50/95 text-indigo-950 dark:border-indigo-400/50 dark:bg-indigo-950/70 dark:text-indigo-100',
  emerald: 'border-emerald-500/60 bg-emerald-50/95 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-950/70 dark:text-emerald-100',
  amber: 'border-amber-500/60 bg-amber-50/95 text-amber-950 dark:border-amber-400/50 dark:bg-amber-950/70 dark:text-amber-100',
  rose: 'border-rose-500/60 bg-rose-50/95 text-rose-950 dark:border-rose-400/50 dark:bg-rose-950/70 dark:text-rose-100',
  slate: 'border-slate-400/70 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100',
};

const FIRST_PORT_Y = 86;
const PORT_STEP_Y = 42;

export const SequenceLifelineNode = memo(function SequenceLifelineNode({
  id,
  data,
  height,
  selected,
}: NodeProps<ArchNode>) {
  const lifeData = data as SequenceLifelineData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const extendLifelines = useBoardStore((s) => s.extendLifelines);
  const addSelfLoopEdge = useBoardStore((s) => s.addSelfLoopEdge);
  const duplicateSelected = useBoardStore((s) => s.duplicateSelected);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const isSingleSelected = useBoardStore(selectIsSingleSelection);
  const updateNodeInternals = useUpdateNodeInternals();

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(lifeData.label);
  const inputRef = useRef<HTMLInputElement>(null);

  // Dynamically generate step ports every 42px along the full lifeline height
  const effectiveHeight = height ?? 380;
  const portCount = Math.max(6, Math.floor((effectiveHeight - FIRST_PORT_Y - 18) / PORT_STEP_Y) + 1);
  const portOffsets = Array.from({ length: portCount }, (_, idx) => FIRST_PORT_Y + idx * PORT_STEP_Y);

  useEffect(() => {
    updateNodeInternals(id);
  }, [id, portCount, updateNodeInternals]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    setDraft(lifeData.label);
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && trimmed !== lifeData.label) {
      commitHistory();
      updateNodeData(id, { label: trimmed });
    } else {
      setDraft(lifeData.label);
    }
  };

  const handleClass =
    '!bg-white dark:!bg-slate-900 !border-indigo-500 dark:!border-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150';

  return (
    <div className="group relative flex h-full w-full min-w-[130px] min-h-[240px] flex-col items-center select-none">
      <NodeResizer
        isVisible={selected && !editing}
        minWidth={130}
        minHeight={220}
        lineClassName="!border-indigo-500/60"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white dark:!border-slate-900"
      />

      <NodeToolbar
        isVisible={selected && isSingleSelected && !editing}
        position={Position.Top}
        offset={8}
        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
      >
        <button
          type="button"
          onClick={() => extendLifelines(id, PORT_STEP_Y * 4)}
          className="inline-flex items-center gap-0.5 rounded-lg bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300"
          title="Extend this lifeline by +4 step ports"
        >
          <Plus className="h-3 w-3" />
          4 Steps
        </button>
        <button
          type="button"
          onClick={() => extendLifelines('all', PORT_STEP_Y * 4)}
          className="inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          title="Extend all lifelines together by +4 step ports"
        >
          +4 All
        </button>
        <button
          type="button"
          onClick={() => addSelfLoopEdge(id, 'r-1', 'r-2')}
          className="inline-flex items-center gap-0.5 rounded-lg px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          title="Add self-call loop"
        >
          <RotateCw className="h-3 w-3" />
          Self
        </button>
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
            } ${lifeData.accent === c ? 'ring-2 ring-indigo-500 ring-offset-1' : 'border-black/15'}`}
            title={`Color: ${c}`}
          />
        ))}
        <div className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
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

      {/* Top Actor / Participant Box */}
      <div
        className={`relative z-10 w-full rounded-xl border-2 px-3 py-2 text-center shadow-xs ${
          HEADER_ACCENTS[lifeData.accent ?? 'indigo']
        } ${selected ? 'ring-2 ring-indigo-500/60' : ''}`}
      >
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setDraft(lifeData.label);
                setEditing(false);
              }
            }}
            className="nodrag w-full rounded border border-indigo-500 bg-white px-1.5 py-0.5 text-center text-xs font-semibold text-slate-900 outline-none dark:bg-slate-800 dark:text-slate-100"
          />
        ) : (
          <div
            onDoubleClick={startEditing}
            title="Double-click to rename participant"
            className="truncate text-xs font-bold"
          >
            {lifeData.label}
          </div>
        )}
        {lifeData.role && (
          <div className="mt-0.5 truncate text-[10px] opacity-70">{lifeData.role}</div>
        )}
      </div>

      {/* Vertical Dashed Lifeline Track */}
      <div className="relative flex w-full flex-1 justify-center">
        <div className="h-full w-0 border-l-2 border-dashed border-slate-300 dark:border-slate-600" />
        <div className="pointer-events-none absolute inset-y-2 w-2 rounded-full bg-indigo-500/0 transition group-hover:bg-indigo-500/10" />
      </div>

      {/* Dynamic Multi-Step Vertical Sequence Ports (left & right offset so self-connect is crisp) */}
      {portOffsets.map((topPx, idx) => (
        <Handle
          key={`l-${idx + 1}`}
          id={`l-${idx + 1}`}
          type="source"
          position={Position.Left}
          style={{ top: `${topPx}px`, left: 'calc(50% - 7px)', transform: 'translate(-50%, -50%)' }}
          className={handleClass}
        />
      ))}
      {portOffsets.map((topPx, idx) => (
        <Handle
          key={`r-${idx + 1}`}
          id={`r-${idx + 1}`}
          type="source"
          position={Position.Right}
          style={{ top: `${topPx}px`, left: 'calc(50% + 7px)', transform: 'translate(-50%, -50%)' }}
          className={handleClass}
        />
      ))}

      {/* Bottom Cap with Quick Extend Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          extendLifelines('all', PORT_STEP_Y * 4);
        }}
        title="Click to extend all lifelines (+4 steps)"
        className="nodrag flex h-5 items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 text-[10px] font-semibold text-slate-500 shadow-2xs transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
      >
        <Plus className="h-2.5 w-2.5" />
        <span>Steps ({portCount})</span>
      </button>
    </div>
  );
});
