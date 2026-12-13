import {
  ArrowRightLeft,
  BoxSelect,
  ChevronDown,
  ChevronRight,
  Circle,
  Cloud,
  Cpu,
  Database,
  Diamond,
  GitFork,
  Heading,
  Layers,
  List,
  ListOrdered,
  MonitorSmartphone,
  Plus,
  Search,
  ShieldCheck,
  Square,
  SquareSplitHorizontal,
  StickyNote,
  Type,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import {
  CLOUD_RESOURCE_PRESETS,
  COMPONENT_CATALOG,
  NOTE_PRESETS,
  type CatalogItem,
  type CloudPresetOption,
  type CloudProviderTab,
  type NoteQuickPreset,
} from '../../data/catalog';
import { useBoardStore } from '../../store/useBoardStore';
import type { ArchEdge, ArchNode, ComponentKind, PlacementPreset } from '../../types/board';
import { CloudProviderGlyph, CloudServiceGlyph } from '../icons/CloudGlyphs';

type DockCategoryTab = 'all' | 'system' | 'notes' | 'cloud' | 'flowchart' | 'sequence';
type SectionKey = 'system' | 'notes' | 'cloud' | 'flowchart' | 'sequence';
type CloudLayer = 'Compute' | 'Data & Storage' | 'Messaging' | 'Networking' | 'Security & Ops';

const DOCK_TABS: { id: DockCategoryTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'system', label: 'System' },
  { id: 'notes', label: 'Notes' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'flowchart', label: 'Flow' },
  { id: 'sequence', label: 'Seq' },
];

const CLOUD_LAYERS: CloudLayer[] = [
  'Compute',
  'Data & Storage',
  'Messaging',
  'Networking',
  'Security & Ops',
];

function classifyCloudLayer(opt: CloudPresetOption): CloudLayer {
  const id = opt.id;
  if (/(lambda|ec2|ecs|cloud-run|functions|gce|gke|vm|aks|appservice|stepfunctions|logicapps)/.test(id)) {
    return 'Compute';
  }
  if (/(apigw|alb|cloudfront|route53|lb|cdn|apigee|dns|apim|frontdoor)/.test(id)) {
    return 'Networking';
  }
  if (/(sqs|sns|kinesis|eventbridge|pubsub|tasks|dataflow|servicebus|eventhubs|eventgrid)/.test(id)) {
    return 'Messaging';
  }
  if (/(opensearch|cognito|waf|cloudwatch|armor|monitoring|search|entra|monitor)/.test(id)) {
    return 'Security & Ops';
  }
  return 'Data & Storage';
}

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
  flowStart: Circle,
  flowProcess: Square,
  flowDecision: Diamond,
  flowData: Workflow,
  flowSubprocess: SquareSplitHorizontal,
  seqLifeline: ArrowRightLeft,
  seqBlock: BoxSelect,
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
  flowStart: 'text-emerald-600 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/15',
  flowProcess: 'text-indigo-600 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-500/15',
  flowDecision: 'text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/15',
  flowData: 'text-cyan-600 bg-cyan-50 dark:text-cyan-300 dark:bg-cyan-500/15',
  flowSubprocess: 'text-purple-600 bg-purple-50 dark:text-purple-300 dark:bg-purple-500/15',
  seqLifeline: 'text-indigo-600 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-500/15',
  seqBlock: 'text-violet-600 bg-violet-50 dark:text-violet-300 dark:bg-violet-500/15',
};

const CLOUD_TABS: CloudProviderTab[] = ['AWS', 'GCP', 'Azure'];

const PROVIDER_BADGE_STYLE: Record<CloudProviderTab, string> = {
  AWS: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  GCP: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  Azure: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300',
};

function toCloudPlacementPreset(opt: CloudPresetOption): PlacementPreset {
  return {
    variant: opt.id,
    label: opt.name,
    subtitle: opt.subtitle,
    techBadge: opt.techBadge,
    cloudBadge: opt.provider,
  };
}

function toNotePlacementPreset(np: NoteQuickPreset): PlacementPreset {
  return {
    variant: np.id,
    label: np.label,
    noteHtml: np.html,
    accent: np.accent,
    noteVariant: np.noteVariant,
  };
}

export function ComponentDock() {
  const toolMode = useBoardStore((s) => s.toolMode);
  const setToolMode = useBoardStore((s) => s.setToolMode);
  const nodes = useBoardStore((s) => s.nodes);
  const mergeDiagramElements = useBoardStore((s) => s.mergeDiagramElements);

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<DockCategoryTab>('all');
  const [cloudTab, setCloudTab] = useState<CloudProviderTab>('AWS');
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    system: true,
    notes: true,
    cloud: true,
    flowchart: false,
    sequence: false,
  });

  const normalizedQuery = query.trim().toLowerCase();

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isSectionOpen = (key: SectionKey) =>
    activeCategory !== 'all' || Boolean(normalizedQuery) || openSections[key];

  const matchesQuery = (text: string, desc = '') =>
    !normalizedQuery ||
    text.toLowerCase().includes(normalizedQuery) ||
    desc.toLowerCase().includes(normalizedQuery);

  const systemItems = COMPONENT_CATALOG.filter(
    (item) => item.category === 'system' && matchesQuery(item.label, item.shortDesc)
  );
  const flowchartItems = COMPONENT_CATALOG.filter(
    (item) => item.category === 'flowchart' && matchesQuery(item.label, item.shortDesc)
  );
  const sequenceItems = COMPONENT_CATALOG.filter(
    (item) => item.category === 'sequence' && matchesQuery(item.label, item.shortDesc)
  );
  const notesItems = COMPONENT_CATALOG.filter(
    (item) => item.category === 'notes' && matchesQuery(item.label, item.shortDesc)
  );
  const noteQuickItems = NOTE_PRESETS.filter((np) =>
    matchesQuery(np.label, np.shortDesc)
  );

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
      preset: toCloudPlacementPreset(opt),
    });
  };

  const handleSelectNotePreset = (np: NoteQuickPreset) => {
    if (
      toolMode.type === 'place' &&
      toolMode.kind === 'textNote' &&
      toolMode.preset?.variant === np.id
    ) {
      setToolMode({ type: 'select' });
      return;
    }
    setToolMode({
      type: 'place',
      kind: 'textNote',
      preset: toNotePlacementPreset(np),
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

  const handleInsertQuickSequence = () => {
    const maxY = nodes.reduce((acc, n) => Math.max(acc, n.position.y + 220), 60);
    const startY = nodes.length === 0 ? 110 : maxY;
    const stamp = Date.now().toString(36).slice(-4);
    const cId = `seq-c-${stamp}`;
    const sId = `seq-s-${stamp}`;
    const dId = `seq-d-${stamp}`;

    const newNodes: ArchNode[] = [
      {
        id: cId,
        type: 'sequenceLifelineNode',
        position: { x: 80, y: startY },
        style: { width: 156, height: 340 },
        data: { kind: 'seqLifeline', label: 'Client', role: 'Caller', accent: 'slate' },
      },
      {
        id: sId,
        type: 'sequenceLifelineNode',
        position: { x: 310, y: startY },
        style: { width: 156, height: 340 },
        data: { kind: 'seqLifeline', label: 'API Service', role: 'Backend', accent: 'indigo' },
      },
      {
        id: dId,
        type: 'sequenceLifelineNode',
        position: { x: 540, y: startY },
        style: { width: 156, height: 340 },
        data: { kind: 'seqLifeline', label: 'Database', role: 'Storage', accent: 'emerald' },
      },
    ];

    const newEdges: ArchEdge[] = [
      {
        id: `seq-e1-${stamp}`,
        source: cId,
        target: sId,
        sourceHandle: 'r-1',
        targetHandle: 'l-1',
        type: 'systemEdge',
        data: { label: '1. Request', flowType: 'sync' },
      },
      {
        id: `seq-e2-${stamp}`,
        source: sId,
        target: dId,
        sourceHandle: 'r-2',
        targetHandle: 'l-2',
        type: 'systemEdge',
        data: { label: '2. Query', flowType: 'sync' },
      },
      {
        id: `seq-e3-${stamp}`,
        source: sId,
        target: cId,
        sourceHandle: 'l-4',
        targetHandle: 'r-4',
        type: 'systemEdge',
        data: { label: '3. 200 OK', flowType: 'replication' },
      },
    ];

    mergeDiagramElements(newNodes, newEdges);
  };

  const showSystem = (activeCategory === 'all' || activeCategory === 'system') && systemItems.length > 0;
  const showFlow = (activeCategory === 'all' || activeCategory === 'flowchart') && flowchartItems.length > 0;
  const showSequence = (activeCategory === 'all' || activeCategory === 'sequence') && sequenceItems.length > 0;
  const showNotes =
    (activeCategory === 'all' || activeCategory === 'notes') &&
    (notesItems.length > 0 || noteQuickItems.length > 0);
  const showCloud =
    (activeCategory === 'all' || activeCategory === 'cloud') &&
    (visibleCloudPresets.length > 0 || !normalizedQuery);

  const renderGridTile = (item: CatalogItem) => {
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
        title={`${item.label} — ${item.shortDesc} (Key: ${item.shortcut})`}
        className={`group flex flex-col gap-1.5 rounded-xl border p-2 text-left transition ${
          isActive
            ? 'border-indigo-500 bg-indigo-50/90 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/15'
            : 'border-slate-200/75 bg-slate-50/50 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700 dark:hover:bg-slate-800'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <div
            className={`flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg ${
              ICON_COLORS[item.kind]
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
          <kbd className="rounded border border-slate-200/90 bg-white px-1 py-0.2 font-mono text-[9px] font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-800">
            {item.shortcut}
          </kbd>
        </div>
        <div className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
          {item.label}
        </div>
      </button>
    );
  };

  const renderSectionHeader = (
    key: SectionKey,
    title: string,
    count: number,
    icon?: React.ReactNode,
    rightAction?: React.ReactNode
  ) => {
    const open = isSectionOpen(key);
    return (
      <div className="flex items-center justify-between gap-1 px-1 py-1">
        <button
          type="button"
          onClick={() => toggleSection(key)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        >
          {activeCategory === 'all' &&
            (open ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
            ))}
          {icon}
          <span className="truncate">{title}</span>
          <span className="rounded-full bg-slate-100 px-1.5 py-0.2 text-[9px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {count}
          </span>
        </button>
        {rightAction}
      </div>
    );
  };

  return (
    <aside className="z-20 flex h-full w-[264px] shrink-0 flex-col border-r border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
      {/* Top Search & Structured Category Tabs */}
      <div className="space-y-2 border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search blocks, AWS, flow, notes..."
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

        <div className="grid grid-cols-6 gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
          {DOCK_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`rounded-md py-1 text-[10px] font-semibold transition ${
                activeCategory === tab.id
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-700 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Structured Accordion Sections (System & Whiteboard first, Cloud next, Flowchart & Sequence at the end) */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-2.5">
        {/* 1. System Design */}
        {showSystem && (
          <section className="rounded-xl border border-slate-200/70 bg-white/70 p-2 dark:border-slate-800 dark:bg-slate-950/30">
            {renderSectionHeader('system', 'System Design', systemItems.length)}
            {isSectionOpen('system') && (
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {systemItems.map(renderGridTile)}
              </div>
            )}
          </section>
        )}

        {/* 2. Whiteboard & Notes */}
        {showNotes && (
          <section className="rounded-xl border border-slate-200/70 bg-white/70 p-2 dark:border-slate-800 dark:bg-slate-950/30">
            {renderSectionHeader(
              'notes',
              'Whiteboard & Notes',
              noteQuickItems.length + notesItems.length
            )}
            {isSectionOpen('notes') && (
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {noteQuickItems.map((np) => {
                  const NoteIcon =
                    np.noteVariant === 'bullets'
                      ? List
                      : np.noteVariant === 'numbered'
                        ? ListOrdered
                        : np.noteVariant === 'paragraph'
                          ? Type
                          : Heading;
                  const isActive =
                    toolMode.type === 'place' &&
                    toolMode.kind === 'textNote' &&
                    toolMode.preset?.variant === np.id;
                  return (
                    <button
                      key={np.id}
                      type="button"
                      draggable
                      onDragStart={(e) =>
                        handleDragStart(e, 'textNote', toNotePlacementPreset(np))
                      }
                      onClick={() => handleSelectNotePreset(np)}
                      title={np.shortDesc}
                      className={`flex flex-col gap-1.5 rounded-xl border p-2 text-left transition ${
                        isActive
                          ? 'border-indigo-500 bg-indigo-50/90 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/15'
                          : 'border-slate-200/75 bg-slate-50/50 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex h-6.5 w-6.5 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                        <NoteIcon className="h-3.5 w-3.5" />
                      </div>
                      <div className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                        {np.label}
                      </div>
                    </button>
                  );
                })}
                {notesItems.map(renderGridTile)}
              </div>
            )}
          </section>
        )}

        {/* 3. Cloud Services (Structured by Provider + Architectural Layer) */}
        {showCloud && (
          <section className="rounded-xl border border-slate-200/70 bg-white/70 p-2 dark:border-slate-800 dark:bg-slate-950/30">
            {renderSectionHeader('cloud', 'Cloud Services', visibleCloudPresets.length)}
            {isSectionOpen('cloud') && (
              <div className="mt-1.5 space-y-2">
                {!normalizedQuery && (
                  <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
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

                {CLOUD_LAYERS.map((layer) => {
                  const layerItems = visibleCloudPresets.filter(
                    (opt) => classifyCloudLayer(opt) === layer
                  );
                  if (layerItems.length === 0) return null;
                  return (
                    <div key={layer} className="space-y-1">
                      <div className="px-1 text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        {layer}
                      </div>
                      <div className="space-y-1">
                        {layerItems.map((opt) => {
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
                                handleDragStart(e, 'cloud', toCloudPlacementPreset(opt))
                              }
                              onClick={() => handleSelectCloudPreset(opt)}
                              title={`${opt.provider} · ${opt.subtitle}`}
                              className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1 text-left transition ${
                                isActive
                                  ? 'border-indigo-500 bg-indigo-50/90 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/15'
                                  : 'border-transparent hover:border-slate-200 hover:bg-white dark:hover:border-slate-800 dark:hover:bg-slate-800/80'
                              }`}
                            >
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200/80 bg-white p-0.5 shadow-2xs dark:border-slate-700 dark:bg-slate-800">
                                <CloudServiceGlyph
                                  variant={opt.id}
                                  cloudBadge={opt.provider}
                                  className="h-4 w-4"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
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
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* 4. Flowchart */}
        {showFlow && (
          <section className="rounded-xl border border-slate-200/70 bg-white/70 p-2 dark:border-slate-800 dark:bg-slate-950/30">
            {renderSectionHeader(
              'flowchart',
              'Flowchart',
              flowchartItems.length,
              <GitFork className="h-3 w-3 shrink-0" />
            )}
            {isSectionOpen('flowchart') && (
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {flowchartItems.map(renderGridTile)}
              </div>
            )}
          </section>
        )}

        {/* 5. Sequence Diagram */}
        {showSequence && (
          <section className="rounded-xl border border-slate-200/70 bg-white/70 p-2 dark:border-slate-800 dark:bg-slate-950/30">
            {renderSectionHeader(
              'sequence',
              'Sequence',
              sequenceItems.length,
              undefined,
              <button
                type="button"
                onClick={handleInsertQuickSequence}
                className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                title="Drop 3 connected lifelines onto this board"
              >
                <Plus className="h-2.5 w-2.5" />
                3-Actor
              </button>
            )}
            {isSectionOpen('sequence') && (
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {sequenceItems.map(renderGridTile)}
              </div>
            )}
          </section>
        )}

        {!showSystem && !showFlow && !showSequence && !showNotes && !showCloud && (
          <p className="px-2 py-6 text-center text-xs text-slate-400">
            No matching items. Clear search or add a custom service directly on any box.
          </p>
        )}
      </div>

      <div className="border-t border-slate-200 px-3.5 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center justify-between">
          <span>Placement</span>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">
            Drag or 1-Click
          </span>
        </div>
        <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
          Self-connect via handles or toolbar <span className="font-semibold">Self</span> button.
        </p>
      </div>
    </aside>
  );
}
