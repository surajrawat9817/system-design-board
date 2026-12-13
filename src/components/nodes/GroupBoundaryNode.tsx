import { NodeResizer, NodeToolbar, Position, type NodeProps } from '@xyflow/react';
import { Trash2 } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { selectIsSingleSelection, useBoardStore } from '../../store/useBoardStore';
import type { ArchNode, GroupBoundaryData } from '../../types/board';

export const GroupBoundaryNode = memo(function GroupBoundaryNode({
  id,
  data,
  selected,
}: NodeProps<ArchNode>) {
  const groupData = data as GroupBoundaryData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const isSingleSelected = useBoardStore(selectIsSingleSelection);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(groupData.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    setDraft(groupData.label);
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && trimmed !== groupData.label) {
      updateNodeData(id, { label: trimmed });
    } else {
      setDraft(groupData.label);
    }
  };

  return (
    <div
      className={`h-full w-full rounded-2xl border-2 border-dashed transition-colors ${
        selected
          ? 'border-indigo-500 bg-indigo-500/[0.04]'
          : 'border-slate-300/90 bg-slate-500/[0.025] dark:border-slate-700 dark:bg-slate-400/[0.03]'
      }`}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={220}
        minHeight={140}
        lineClassName="!border-indigo-500"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white"
      />
      <NodeToolbar
        isVisible={selected && isSingleSelected && !editing}
        position={Position.Top}
        offset={8}
        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
      >
        <button
          type="button"
          onClick={startEditing}
          className="rounded-lg px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Rename Zone
        </button>
        <button
          type="button"
          onClick={deleteSelected}
          className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
          title="Delete Zone"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </NodeToolbar>
      <div className="flex items-center justify-between px-3.5 py-2">
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setDraft(groupData.label);
                setEditing(false);
              }
            }}
            className="nodrag rounded border border-indigo-500 bg-white px-2 py-0.5 text-xs font-semibold text-slate-800 outline-none dark:bg-slate-900 dark:text-slate-100"
          />
        ) : (
          <span
            onDoubleClick={startEditing}
            title="Double-click to rename zone"
            className="rounded-md bg-white/85 px-2 py-0.5 text-xs font-semibold tracking-wide text-slate-600 shadow-2xs dark:bg-slate-900/85 dark:text-slate-300"
          >
            {groupData.label}
          </span>
        )}
        {groupData.subtitle && (
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {groupData.subtitle}
          </span>
        )}
      </div>
    </div>
  );
});
