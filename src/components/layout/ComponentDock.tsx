import {
  BoxSelect,
  Cpu,
  Database,
  Layers,
  MonitorSmartphone,
  ShieldCheck,
  StickyNote,
  Zap,
} from 'lucide-react';
import { COMPONENT_CATALOG, type CatalogItem } from '../../data/catalog';
import { useBoardStore } from '../../store/useBoardStore';
import type { ComponentKind } from '../../types/board';

const ICONS: Record<ComponentKind, typeof Cpu> = {
  client: MonitorSmartphone,
  gateway: ShieldCheck,
  service: Cpu,
  database: Database,
  cache: Zap,
  queue: Layers,
  group: BoxSelect,
  textNote: StickyNote,
};

const ICON_COLORS: Record<ComponentKind, string> = {
  client: 'text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800',
  gateway: 'text-cyan-600 bg-cyan-50 dark:text-cyan-300 dark:bg-cyan-500/15',
  service: 'text-indigo-600 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-500/15',
  database: 'text-emerald-600 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/15',
  cache: 'text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/15',
  queue: 'text-purple-600 bg-purple-50 dark:text-purple-300 dark:bg-purple-500/15',
  group: 'text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800',
  textNote: 'text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/15',
};

export function ComponentDock() {
  const toolMode = useBoardStore((s) => s.toolMode);
  const setToolMode = useBoardStore((s) => s.setToolMode);

  const handleSelectItem = (item: CatalogItem) => {
    if (toolMode.type === 'place' && toolMode.kind === item.kind) {
      setToolMode({ type: 'select' });
      return;
    }
    setToolMode({ type: 'place', kind: item.kind });
  };

  const handleDragStart = (e: React.DragEvent<HTMLButtonElement>, kind: ComponentKind) => {
    e.dataTransfer.setData('application/archcraft-kind', kind);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="z-20 flex h-full w-[220px] shrink-0 flex-col border-r border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
      <div className="border-b border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Components
        </div>
        <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
          Drag onto board or click once to place
        </p>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {COMPONENT_CATALOG.map((item) => {
          const Icon = ICONS[item.kind];
          const isActive = toolMode.type === 'place' && toolMode.kind === item.kind;

          return (
            <button
              key={item.kind}
              type="button"
              draggable
              onDragStart={(e) => handleDragStart(e, item.kind)}
              onClick={() => handleSelectItem(item)}
              title={`${item.shortDesc} (Shortcut: ${item.shortcut})`}
              className={`group flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${
                isActive
                  ? 'border-indigo-500 bg-indigo-50/90 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/15'
                  : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-800/60'
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  ICON_COLORS[item.kind]
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {item.label}
                  </span>
                  <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.2 font-mono text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    {item.shortcut}
                  </kbd>
                </div>
                <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {item.shortDesc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-slate-200 px-3.5 py-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center justify-between">
          <span>Placement mode</span>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">1-Click Auto-Exit</span>
        </div>
        <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
          Hold <kbd className="rounded bg-slate-100 px-1 dark:bg-slate-800">Shift</kbd> while clicking to stamp multiple.
        </p>
      </div>
    </aside>
  );
}
