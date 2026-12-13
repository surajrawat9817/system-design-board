import { NodeResizer, NodeToolbar, Position, type NodeProps } from '@xyflow/react';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Code, Copy, List, Pencil, Trash2 } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { useBoardStore } from '../../store/useBoardStore';
import type { ArchNode, NoteAccent, TextNoteData } from '../../types/board';

const ACCENT_STYLES: Record<NoteAccent, string> = {
  amber: 'border-amber-300/90 bg-amber-50/90 dark:border-amber-500/40 dark:bg-amber-950/35',
  indigo: 'border-indigo-300/90 bg-indigo-50/90 dark:border-indigo-500/40 dark:bg-indigo-950/35',
  emerald: 'border-emerald-300/90 bg-emerald-50/90 dark:border-emerald-500/40 dark:bg-emerald-950/35',
  rose: 'border-rose-300/90 bg-rose-50/90 dark:border-rose-500/40 dark:bg-rose-950/35',
  slate: 'border-slate-300 bg-white/95 dark:border-slate-700 dark:bg-slate-900/95',
};

export const TextNoteNode = memo(function TextNoteNode({
  id,
  data,
  selected,
}: NodeProps<ArchNode>) {
  const noteData = data as TextNoteData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const duplicateSelected = useBoardStore((s) => s.duplicateSelected);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const [isEditing, setIsEditing] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Write whiteboard notes, math, or trade-offs...',
      }),
    ],
    content: noteData.html,
    editable: isEditing,
    editorProps: {
      attributes: {
        class:
          'tiptap-editor text-[13px] text-slate-800 dark:text-slate-100 leading-relaxed min-h-[56px]',
      },
    },
    onUpdate: ({ editor: ed }) => {
      updateNodeData(id, { html: ed.getHTML() });
    },
    onBlur: () => {
      setIsEditing(false);
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(isEditing);
    if (isEditing) {
      editor.commands.focus('end');
    }
  }, [editor, isEditing]);

  useEffect(() => {
    if (!editor || isEditing) return;
    if (editor.getHTML() !== noteData.html) {
      editor.commands.setContent(noteData.html, { emitUpdate: false });
    }
  }, [editor, noteData.html, isEditing]);

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      className={`group relative flex h-full w-full flex-col rounded-xl border shadow-xs transition-shadow ${
        ACCENT_STYLES[noteData.accent ?? 'amber']
      } ${selected ? 'ring-2 ring-indigo-500/65 shadow-md' : 'hover:shadow-sm'}`}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={200}
        minHeight={100}
        lineClassName="!border-indigo-400"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white"
      />
      <NodeToolbar
        isVisible={selected && !isEditing}
        position={Position.Top}
        offset={8}
        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
      >
        {(['amber', 'indigo', 'emerald', 'rose', 'slate'] as NoteAccent[]).map((accent) => (
          <button
            key={accent}
            type="button"
            onClick={() => updateNodeData(id, { accent })}
            title={`Accent: ${accent}`}
            className={`h-4 w-4 rounded-full border transition ${
              accent === 'amber'
                ? 'bg-amber-300'
                : accent === 'indigo'
                  ? 'bg-indigo-300'
                  : accent === 'emerald'
                    ? 'bg-emerald-300'
                    : accent === 'rose'
                      ? 'bg-rose-300'
                      : 'bg-slate-300'
            } ${noteData.accent === accent ? 'ring-2 ring-indigo-500 ring-offset-1' : 'border-black/15'}`}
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

      {/* Minimal Header / Format Strip */}
      <div className="flex items-center justify-between border-b border-black/5 px-2.5 py-1 dark:border-white/10">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Whiteboard Note
        </span>

        {isEditing && editor ? (
          <div
            className="nodrag flex items-center gap-0.5"
            onMouseDown={(e) => e.preventDefault()}
          >
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`rounded p-1 text-xs transition ${
                editor.isActive('bold')
                  ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-500 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              title="Bold"
            >
              <Bold className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`rounded p-1 text-xs transition ${
                editor.isActive('bulletList')
                  ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-500 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              title="Bullet List"
            >
              <List className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={`rounded p-1 text-xs transition ${
                editor.isActive('code')
                  ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-500 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              title="Inline Code"
            >
              <Code className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
            className="nodrag flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-500 opacity-0 transition hover:bg-black/5 group-hover:opacity-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <Pencil className="h-2.5 w-2.5" />
            Edit
          </button>
        )}
      </div>

      {/* Smooth Rich Text Content */}
      <div
        className={`flex-1 overflow-auto px-3 py-2 ${isEditing ? 'nodrag nowheel cursor-text' : 'cursor-grab'}`}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
});
