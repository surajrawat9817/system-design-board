import { Keyboard, X } from 'lucide-react';
import { COMPONENT_CATALOG } from '../../data/catalog';
import { useBoardStore } from '../../store/useBoardStore';

const TOOL_SHORTCUTS = [
  { key: 'V', label: 'Select & Move mode' },
  { key: 'H', label: 'Pan canvas mode' },
  { key: 'T', label: 'Direct text / paragraph tool' },
  { key: 'P', label: 'Smooth whiteboard ink pen' },
  { key: 'E', label: 'Erase ink strokes' },
  { key: 'Esc', label: 'Cancel placement / return to Select' },
  { key: 'Cmd/Ctrl + Z', label: 'Undo' },
  { key: 'Cmd/Ctrl + Shift + Z', label: 'Redo' },
  { key: 'Cmd/Ctrl + C', label: 'Copy selected box(es)' },
  { key: 'Cmd/Ctrl + X', label: 'Cut selected box(es)' },
  { key: 'Cmd/Ctrl + V', label: 'Paste copied box(es)' },
  { key: 'Cmd/Ctrl + D', label: 'Duplicate selected node' },
  { key: 'Delete / Backspace', label: 'Delete selected node or connector' },
  { key: 'Arrow Keys', label: 'Nudge selected box cleanly' },
];

export function ShortcutsModal() {
  const isShortcutsOpen = useBoardStore((s) => s.isShortcutsOpen);
  const setShortcutsOpen = useBoardStore((s) => s.setShortcutsOpen);

  if (!isShortcutsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Keyboard Shortcuts
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShortcutsOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              1-Click Place Components
            </div>
            <div className="space-y-1.5">
              {COMPONENT_CATALOG.map((item) => (
                <div key={item.kind} className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
                  <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {item.shortcut}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Canvas &amp; Editing
            </div>
            <div className="space-y-1.5">
              {TOOL_SHORTCUTS.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-slate-700 dark:text-slate-300">{s.label}</span>
                  <kbd className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
