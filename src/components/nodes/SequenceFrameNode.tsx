import { NodeResizer, NodeToolbar, Position, type NodeProps } from '@xyflow/react';
import { Trash2 } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { selectIsSingleSelection, useBoardStore } from '../../store/useBoardStore';
import type {
  ArchNode,
  SequenceBlockData,
  SequenceBlockType,
} from '../../types/board';

const BLOCK_TYPES: SequenceBlockType[] = ['ALT', 'LOOP', 'OPT', 'PAR', 'CRITICAL'];

export const SequenceFrameNode = memo(function SequenceFrameNode({
  id,
  data,
  selected,
}: NodeProps<ArchNode>) {
  const blockData = data as SequenceBlockData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const isSingleSelected = useBoardStore(selectIsSingleSelection);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(blockData.condition);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    setDraft(blockData.condition);
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed !== blockData.condition) {
      commitHistory();
      updateNodeData(id, { condition: trimmed });
    }
  };

  return (
    <div
      className={`h-full w-full rounded-xl border-2 transition-colors ${
        selected
          ? 'border-indigo-500 bg-indigo-500/[0.04]'
          : 'border-indigo-300/80 bg-indigo-500/[0.02] dark:border-indigo-500/40'
      }`}
    >
      <NodeResizer
        isVisible={selected && !editing}
        minWidth={220}
        minHeight={110}
        lineClassName="!border-indigo-500"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white"
      />
      <NodeToolbar
        isVisible={selected && isSingleSelected && !editing}
        position={Position.Top}
        offset={8}
        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
      >
        <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
          {BLOCK_TYPES.map((bt) => (
            <button
              key={bt}
              type="button"
              onClick={() => updateNodeData(id, { blockType: bt })}
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition ${
                blockData.blockType === bt
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-700 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {bt}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={deleteSelected}
          className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
          title="Delete fragment frame"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </NodeToolbar>

      {/* Classic UML Sequence Fragment Corner Tab + Condition */}
      <div className="flex items-center gap-2">
        <span className="rounded-tl-[10px] rounded-br-lg bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
          {blockData.blockType}
        </span>
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setDraft(blockData.condition);
                setEditing(false);
              }
            }}
            className="nodrag rounded border border-indigo-500 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-800 outline-none dark:bg-slate-900 dark:text-slate-100"
          />
        ) : (
          <span
            onDoubleClick={startEditing}
            title="Double-click to edit guard/condition"
            className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:bg-slate-900/80 dark:text-slate-300"
          >
            [{blockData.condition || 'condition'}]
          </span>
        )}
      </div>
    </div>
  );
});
