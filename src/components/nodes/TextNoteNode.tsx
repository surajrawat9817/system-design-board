import { NodeResizer, NodeToolbar, Position, type NodeProps } from '@xyflow/react';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Code,
  Copy,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Minus,
  Pencil,
  Pilcrow,
  Plus,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { selectIsSingleSelection, useBoardStore } from '../../store/useBoardStore';
import type { ArchNode, NoteAccent, TextNoteData } from '../../types/board';

const FONT_SIZE_PRESETS = [10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64, 72];
const MIN_FONT_SIZE = 10;
const MAX_FONT_SIZE = 72;

const ACCENT_STYLES: Record<NoteAccent, string> = {
  amber: 'border-amber-300/90 bg-amber-50/95 dark:border-amber-500/40 dark:bg-amber-950/40',
  indigo: 'border-indigo-300/90 bg-indigo-50/95 dark:border-indigo-500/40 dark:bg-indigo-950/40',
  emerald: 'border-emerald-300/90 bg-emerald-50/95 dark:border-emerald-500/40 dark:bg-emerald-950/40',
  rose: 'border-rose-300/90 bg-rose-50/95 dark:border-rose-500/40 dark:bg-rose-950/40',
  slate: 'border-slate-300 bg-white/95 dark:border-slate-700 dark:bg-slate-900/95',
};

const DIRECT_TEXT_COLOR: Record<NoteAccent, string> = {
  slate: 'text-slate-900 dark:text-slate-100',
  indigo: 'text-indigo-700 dark:text-indigo-300',
  emerald: 'text-emerald-700 dark:text-emerald-300',
  amber: 'text-amber-700 dark:text-amber-300',
  rose: 'text-rose-700 dark:text-rose-300',
};

export const TextNoteNode = memo(function TextNoteNode({
  id,
  data,
  selected,
}: NodeProps<ArchNode>) {
  const noteData = data as TextNoteData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const growNodeHeight = useBoardStore((s) => s.growNodeHeight);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const duplicateSelected = useBoardStore((s) => s.duplicateSelected);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const isSingleSelected = useBoardStore(selectIsSingleSelection);

  const [isEditing, setIsEditing] = useState(() => Boolean(noteData.autoFocus));
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false);
  const contentWrapRef = useRef<HTMLDivElement>(null);
  const sizeControlRef = useRef<HTMLDivElement>(null);

  const variant = noteData.noteVariant ?? 'note';
  const isDirectText = variant === 'heading' || variant === 'paragraph';
  const fontSize = noteData.fontSize ?? (isDirectText ? 14 : 13);

  const placeholderText =
    variant === 'heading'
      ? 'Type heading...'
      : variant === 'paragraph'
        ? 'Type paragraph...'
        : variant === 'bullets'
          ? 'Type bullet point...'
          : variant === 'numbered'
            ? 'Type step...'
            : 'Write whiteboard notes, math, or trade-offs...';

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: placeholderText,
      }),
    ],
    content: noteData.html,
    editable: isEditing,
    editorProps: {
      attributes: {
        class: `tiptap-editor leading-relaxed min-h-[28px] ${
          isDirectText
            ? DIRECT_TEXT_COLOR[noteData.accent ?? 'slate']
            : 'text-slate-800 dark:text-slate-100 min-h-[56px]'
        }`,
      },
    },
    onUpdate: ({ editor: ed }) => {
      updateNodeData(id, { html: ed.getHTML() });
    },
    onBlur: () => {
      setIsEditing(false);
      if (noteData.autoFocus) {
        updateNodeData(id, { autoFocus: false });
      }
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

  useEffect(() => {
    if (!sizeMenuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (sizeControlRef.current && !sizeControlRef.current.contains(e.target as Node)) {
        setSizeMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [sizeMenuOpen]);

  const applyFontSize = (nextSize: number) => {
    const clamped = Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, nextSize));
    setSizeMenuOpen(false);
    if (clamped === fontSize) return;
    commitHistory();
    updateNodeData(id, { fontSize: clamped });
    if (clamped > fontSize) {
      requestAnimationFrame(() => {
        const el = contentWrapRef.current;
        if (el && el.scrollHeight > el.clientHeight + 2) {
          growNodeHeight(id, el.scrollHeight - el.clientHeight + 4);
        }
      });
    }
  };

  const stepFontSize = (direction: -1 | 1) => {
    const next =
      direction === 1
        ? (FONT_SIZE_PRESETS.find((p) => p > fontSize) ?? Math.min(MAX_FONT_SIZE, fontSize + 4))
        : ([...FONT_SIZE_PRESETS].reverse().find((p) => p < fontSize) ??
          Math.max(MIN_FONT_SIZE, fontSize - 2));
    applyFontSize(next);
  };

  const toggleCardStyle = () => {
    updateNodeData(id, {
      noteVariant: isDirectText ? 'note' : 'paragraph',
      accent: isDirectText ? 'amber' : 'slate',
    });
  };

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      className={`group relative flex h-full w-full flex-col rounded-xl transition ${
        isDirectText
          ? isEditing
            ? 'border border-indigo-400/80 bg-white/75 shadow-sm backdrop-blur-xs dark:border-indigo-500/60 dark:bg-slate-900/75'
            : selected
              ? 'border border-dashed border-indigo-400/80 bg-white/30 dark:border-indigo-500/60 dark:bg-slate-900/30'
              : 'border border-transparent hover:border-slate-300/80 hover:bg-white/40 dark:hover:border-slate-700/80 dark:hover:bg-slate-900/40'
          : `border shadow-xs ${ACCENT_STYLES[noteData.accent ?? 'amber']} ${
              selected ? 'ring-2 ring-indigo-500/65 shadow-md' : 'hover:shadow-sm'
            }`
      }`}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={140}
        minHeight={isDirectText ? 44 : 96}
        lineClassName="!border-indigo-400"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white"
      />

      <NodeToolbar
        isVisible={Boolean((selected && isSingleSelected) || isEditing)}
        position={Position.Top}
        offset={8}
        onMouseDown={(e) => e.preventDefault()}
        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
      >
        {editor && (
          <>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              className={`rounded-lg p-1 text-xs transition ${
                editor.isActive('heading', { level: 1 })
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Heading 1"
            >
              <Heading1 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={`rounded-lg p-1 text-xs transition ${
                editor.isActive('heading', { level: 2 })
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Heading 2"
            >
              <Heading2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setParagraph().run()}
              className={`rounded-lg p-1 text-xs transition ${
                editor.isActive('paragraph')
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Paragraph"
            >
              <Pilcrow className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`rounded-lg p-1 text-xs transition ${
                editor.isActive('bold')
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Bold"
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`rounded-lg p-1 text-xs transition ${
                editor.isActive('bulletList')
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Bullet List"
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={`rounded-lg p-1 text-xs transition ${
                editor.isActive('orderedList')
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Numbered List"
            >
              <ListOrdered className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={`rounded-lg p-1 text-xs transition ${
                editor.isActive('code')
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Inline Code"
            >
              <Code className="h-3.5 w-3.5" />
            </button>
            <div className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
            <div
              ref={sizeControlRef}
              className="relative flex items-center gap-0.5 rounded-lg bg-slate-100/80 px-0.5 py-0.5 dark:bg-slate-800/80"
            >
              <button
                type="button"
                onClick={() => stepFontSize(-1)}
                disabled={fontSize <= MIN_FONT_SIZE}
                className="rounded p-0.5 text-slate-600 transition hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Decrease font size"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setSizeMenuOpen((o) => !o)}
                className="min-w-[34px] rounded px-1 py-0.5 text-center font-mono text-[11px] font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-700"
                title="Choose font size"
              >
                {fontSize}px
              </button>
              <button
                type="button"
                onClick={() => stepFontSize(1)}
                disabled={fontSize >= MAX_FONT_SIZE}
                className="rounded p-0.5 text-slate-600 transition hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Increase font size"
              >
                <Plus className="h-3 w-3" />
              </button>

              {sizeMenuOpen && (selected || isEditing) && (
                <div className="absolute left-1/2 top-full z-50 mt-1.5 grid w-36 -translate-x-1/2 grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  {FONT_SIZE_PRESETS.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => applyFontSize(sz)}
                      className={`rounded-md px-1.5 py-1 font-mono text-[11px] font-medium transition ${
                        fontSize === sz
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
          </>
        )}

        {(['slate', 'amber', 'indigo', 'emerald', 'rose'] as NoteAccent[]).map((accent) => (
          <button
            key={accent}
            type="button"
            onClick={() => updateNodeData(id, { accent })}
            title={`Color: ${accent}`}
            className={`h-3.5 w-3.5 rounded-full border transition ${
              accent === 'amber'
                ? 'bg-amber-300'
                : accent === 'indigo'
                  ? 'bg-indigo-400'
                  : accent === 'emerald'
                    ? 'bg-emerald-400'
                    : accent === 'rose'
                      ? 'bg-rose-400'
                      : 'bg-slate-500'
            } ${noteData.accent === accent ? 'ring-2 ring-indigo-500 ring-offset-1' : 'border-black/15'}`}
          />
        ))}

        <div className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-slate-700" />

        <button
          type="button"
          onClick={toggleCardStyle}
          className={`rounded-lg p-1 transition ${
            !isDirectText
              ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
          title={isDirectText ? 'Convert to Sticky Card' : 'Convert to Plain Canvas Text'}
        >
          <StickyNote className="h-3.5 w-3.5" />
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

      {/* Card Header (only shown for boxed card variants, hidden for direct Heading/Paragraph) */}
      {!isDirectText && (
        <div className="flex items-center justify-between border-b border-black/5 px-2.5 py-1 dark:border-white/10">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {variant === 'bullets'
              ? 'Bullet Points'
              : variant === 'numbered'
                ? 'Numbered Steps'
                : 'Sticky Note'}
          </span>
          {!isEditing && (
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
      )}

      {/* Smooth Rich Text Content */}
      <div
        ref={contentWrapRef}
        style={{ fontSize: `${fontSize}px` }}
        className={`flex-1 overflow-auto ${isDirectText ? 'px-2.5 py-1.5' : 'px-3 py-2'} ${
          isEditing ? 'nodrag nowheel cursor-text' : 'cursor-grab'
        }`}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
});
