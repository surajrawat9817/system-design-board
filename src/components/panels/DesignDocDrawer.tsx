import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Calculator, Code, Heading2, List, ListOrdered, X } from 'lucide-react';
import { useEffect } from 'react';
import { useBoardStore } from '../../store/useBoardStore';

export function DesignDocDrawer() {
  const isDocOpen = useBoardStore((s) => s.isDocOpen);
  const setDocOpen = useBoardStore((s) => s.setDocOpen);
  const designDocHtml = useBoardStore((s) => s.designDocHtml);
  const setDesignDocHtml = useBoardStore((s) => s.setDesignDocHtml);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Write functional requirements, capacity math, and trade-offs...',
      }),
    ],
    content: designDocHtml,
    editorProps: {
      attributes: {
        class:
          'tiptap-editor min-h-[420px] text-sm text-slate-800 dark:text-slate-100 leading-relaxed focus:outline-none',
      },
    },
    onUpdate: ({ editor: ed }) => {
      setDesignDocHtml(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (editor.getHTML() !== designDocHtml) {
      editor.commands.setContent(designDocHtml, { emitUpdate: false });
    }
  }, [editor, designDocHtml]);

  if (!isDocOpen) return null;

  const insertCapacityBlock = () => {
    if (!editor) return;
    editor
      .chain()
      .focus()
      .insertContent(
        `<h3>Capacity Estimation</h3><ul><li><strong>DAU:</strong> 5M users</li><li><strong>Avg QPS:</strong> 5M × 10 / 86,400 ≈ 580 req/s (Peak ~1,750 req/s)</li><li><strong>Storage / yr:</strong> 580 × 1 KB × 86,400 × 365 ≈ 18 TB/yr</li></ul>`
      )
      .run();
  };

  return (
    <aside className="z-30 flex h-full w-[380px] shrink-0 flex-col border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Design Walkthrough &amp; Scale Math
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Auto-saved locally with your architecture board
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDocOpen(false)}
          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          title="Close notes drawer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Rich-Text Toolbar */}
      {editor && (
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`rounded-md p-1.5 text-xs transition ${
              editor.isActive('heading', { level: 2 })
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title="Heading"
          >
            <Heading2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`rounded-md p-1.5 text-xs transition ${
              editor.isActive('bold')
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title="Bold"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`rounded-md p-1.5 text-xs transition ${
              editor.isActive('bulletList')
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title="Bullet list"
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`rounded-md p-1.5 text-xs transition ${
              editor.isActive('orderedList')
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title="Numbered list"
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            className={`rounded-md p-1.5 text-xs transition ${
              editor.isActive('codeBlock')
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title="Code block"
          >
            <Code className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={insertCapacityBlock}
            className="ml-auto inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
          >
            <Calculator className="h-3 w-3" />
            + Capacity Math
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-3">
        <EditorContent editor={editor} />
      </div>
    </aside>
  );
}
