import {
  BoxSelect,
  Cloud,
  Cpu,
  Database,
  Layers,
  MonitorSmartphone,
  Search,
  ShieldCheck,
  StickyNote,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import {
  CLOUD_RESOURCE_PRESETS,
  COMPONENT_CATALOG,
  type CatalogItem,
  type CloudPresetOption,
  type CloudProviderTab,
} from '../../data/catalog';
import { useBoardStore } from '../../store/useBoardStore';
import type { ComponentKind, PlacementPreset } from '../../types/board';
import { CloudProviderGlyph, CloudServiceGlyph } from '../icons/CloudGlyphs';

const ICONS: Record<ComponentKind, typeof Cpu> = {
  client: MonitorSmartphone,
  gateway: ShieldCheck,
  service: Cpu,
  database: Database,
  cache: Zap,
  queue: Layers,
  cloud: Cloud,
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
  cloud: 'text-sky-600 bg-sky-50 dark:text-sky-300 dark:bg-sky-500/15',
  group: 'text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800',
  textNote: 'text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/15',
};

const CLOUD_TABS: CloudProviderTab[] = ['AWS', 'GCP', 'Azure'];

const PROVIDER_BADGE_STYLE: Record<CloudProviderTab, string> = {
  AWS: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  GCP: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  Azure: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300',
};

function toPlacementPreset(opt: CloudPresetOption): PlacementPreset {
  return {
    variant: opt.id,
    label: opt.name,
    subtitle: opt.subtitle,
    techBadge: opt.techBadge,
    cloudBadge: opt.provider,
  };
}

export function ComponentDock() {
  const toolMode = useBoardStore((s) => s.toolMode);
  const setToolMode = useBoardStore((s) => s.setToolMode);
  const [query, setQuery] = useState('');
  const [cloudTab, setCloudTab] = useState<CloudProviderTab>('AWS');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCatalog = normalizedQuery
    ? COMPONENT_CATALOG.filter(
        (item) =>
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.shortDesc.toLowerCase().includes(normalizedQuery)
      )
    : COMPONENT_CATALOG;

  const allCloudPresets = [
    ...CLOUD_RESOURCE_PRESETS.AWS,
    ...CLOUD_RESOURCE_PRESETS.GCP,
    ...CLOUD_RESOURCE_PRESETS.Azure,
  ];

  const visibleCloudPresets = normalizedQuery
    ? allCloudPresets.filter(
        (opt) =>
          opt.name.toLowerCase().includes(normalizedQuery) ||
          opt.techBadge.toLowerCase().includes(normalizedQuery) ||
          opt.provider.toLowerCase().includes(normalizedQuery) ||
          opt.subtitle.toLowerCase().includes(normalizedQuery)
      )
    : CLOUD_RESOURCE_PRESETS[cloudTab];

  const handleSelectItem = (item: CatalogItem) => {
    if (
      toolMode.type === 'place' &&
      toolMode.kind === item.kind &&
      !toolMode.preset
    ) {
      setToolMode({ type: 'select' });
      return;
    }
    setToolMode({ type: 'place', kind: item.kind });
  };

  const handleSelectCloudPreset = (opt: CloudPresetOption) => {
    if (
      toolMode.type === 'place' &&
      toolMode.kind === 'cloud' &&
      toolMode.preset?.variant === opt.id
    ) {
      setToolMode({ type: 'select' });
      return;
    }
    setToolMode({
      type: 'place',
      kind: 'cloud',
      preset: toPlacementPreset(opt),
    });
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLButtonElement>,
    kind: ComponentKind,
    preset?: PlacementPreset
  ) => {
    e.dataTransfer.setData('application/archcraft-kind', kind);
    if (preset) {
      e.dataTransfer.setData('application/archcraft-preset', JSON.stringify(preset));
    }
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="z-20 flex h-full w-[244px] shrink-0 flex-col border-r border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
      <div className="border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Components
        </div>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Lambda, S3, DB..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="Clear search"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5">
        {/* Core Architecture Components */}
        {filteredCatalog.length > 0 && (
          <div className="space-y-1">
            {filteredCatalog.map((item) => {
              const Icon = ICONS[item.kind];
              const isActive =
                toolMode.type === 'place' &&
                toolMode.kind === item.kind &&
                !toolMode.preset;

              return (
                <button
                  key={item.kind}
                  type="button"
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.kind)}
                  onClick={() => handleSelectItem(item)}
                  title={`${item.shortDesc} (Shortcut: ${item.shortcut})`}
                  className={`group flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left transition ${
                    isActive
                      ? 'border-indigo-500 bg-indigo-50/90 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/15'
                      : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      ICON_COLORS[item.kind]
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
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
        )}

        {/* Dedicated Cloud Services Section (AWS / GCP / Azure) */}
        <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cloud Services
            </span>
            <span className="text-[10px] text-slate-400">Drag or click</span>
          </div>

          {!normalizedQuery && (
            <div className="mb-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
              {CLOUD_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCloudTab(tab)}
                  className={`flex items-center justify-center gap-1 rounded-md py-1 text-[11px] font-semibold transition ${
                    cloudTab === tab
                      ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-700 dark:text-indigo-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  <CloudProviderGlyph provider={tab} className="h-3 w-3 shrink-0" />
                  <span>{tab}</span>
                </button>
              ))}
            </div>
          )}

          {visibleCloudPresets.length > 0 ? (
            <div className="space-y-1">
              {visibleCloudPresets.map((opt) => {
                const isActive =
                  toolMode.type === 'place' &&
                  toolMode.kind === 'cloud' &&
                  toolMode.preset?.variant === opt.id;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    draggable
                    onDragStart={(e) =>
                      handleDragStart(e, 'cloud', toPlacementPreset(opt))
                    }
                    onClick={() => handleSelectCloudPreset(opt)}
                    title={`${opt.provider} · ${opt.subtitle}`}
                    className={`flex w-full items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition ${
                      isActive
                        ? 'border-indigo-500 bg-indigo-50/90 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/15'
                        : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-white p-1 shadow-2xs dark:border-slate-700 dark:bg-slate-800">
                      <CloudServiceGlyph variant={opt.id} cloudBadge={opt.provider} className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {opt.name}
                        </span>
                        {normalizedQuery && (
                          <span
                            className={`shrink-0 rounded px-1 py-0.2 text-[9px] font-semibold ${
                              PROVIDER_BADGE_STYLE[opt.provider]
                            }`}
                          >
                            {opt.provider}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {opt.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="px-2 py-3 text-center text-[11px] text-slate-400">
              No matching components. You can still add custom services directly on any box.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-slate-200 px-3.5 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center justify-between">
          <span>Placement mode</span>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">1-Click Auto-Exit</span>
        </div>
        <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
          Hold <kbd className="rounded bg-slate-100 px-1 dark:bg-slate-800">Shift</kbd> to stamp multiple.
        </p>
      </div>
    </aside>
  );
}
