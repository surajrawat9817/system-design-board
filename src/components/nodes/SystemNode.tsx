import { Handle, NodeResizer, NodeToolbar, Position, type NodeProps } from '@xyflow/react';
import {
  ChevronDown,
  Cloud,
  Copy,
  Cpu,
  Database,
  Layers,
  MonitorSmartphone,
  RotateCw,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Zap,
} from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import {
  CLOUD_BADGES,
  CLOUD_RESOURCE_PRESETS,
  COMPONENT_VARIANTS,
  type CloudPresetOption,
  type CloudProviderTab,
  type ComponentVariantOption,
} from '../../data/catalog';
import { selectIsSingleSelection, useBoardStore } from '../../store/useBoardStore';
import type { ArchNode, ConsistencyMode, SystemNodeData } from '../../types/board';
import { hasRealCloudIcon } from '../../utils/cloudIconMap';
import { VARIANT_ICONS } from '../../utils/icons';
import { CloudProviderGlyph, CloudServiceGlyph } from '../icons/CloudGlyphs';

const KIND_STYLES: Record<
  SystemNodeData['kind'],
  {
    accentBorder: string;
    selectedRing: string;
    badgeBg: string;
    iconBg: string;
    headerTint: string;
    pillHover: string;
    Icon: typeof Server;
    tag: string;
  }
> = {
  service: {
    accentBorder: 'border-indigo-500/40 dark:border-indigo-400/40',
    selectedRing: 'ring-2 ring-indigo-500/70 shadow-lg shadow-indigo-500/15',
    badgeBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    iconBg: 'bg-indigo-600 text-white',
    headerTint: 'from-indigo-500/10 to-transparent',
    pillHover: 'hover:bg-indigo-500/15 hover:text-indigo-700 dark:hover:text-indigo-300',
    Icon: Cpu,
    tag: 'SERVICE',
  },
  database: {
    accentBorder: 'border-emerald-500/45 dark:border-emerald-400/45',
    selectedRing: 'ring-2 ring-emerald-500/70 shadow-lg shadow-emerald-500/15',
    badgeBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    iconBg: 'bg-emerald-600 text-white',
    headerTint: 'from-emerald-500/12 to-transparent',
    pillHover: 'hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300',
    Icon: Database,
    tag: 'DATABASE',
  },
  cache: {
    accentBorder: 'border-amber-500/45 dark:border-amber-400/45',
    selectedRing: 'ring-2 ring-amber-500/70 shadow-lg shadow-amber-500/15',
    badgeBg: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    iconBg: 'bg-amber-500 text-white',
    headerTint: 'from-amber-500/12 to-transparent',
    pillHover: 'hover:bg-amber-500/15 hover:text-amber-800 dark:hover:text-amber-300',
    Icon: Zap,
    tag: 'CACHE',
  },
  queue: {
    accentBorder: 'border-purple-500/45 dark:border-purple-400/45',
    selectedRing: 'ring-2 ring-purple-500/70 shadow-lg shadow-purple-500/15',
    badgeBg: 'bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
    iconBg: 'bg-purple-600 text-white',
    headerTint: 'from-purple-500/12 to-transparent',
    pillHover: 'hover:bg-purple-500/15 hover:text-purple-700 dark:hover:text-purple-300',
    Icon: Layers,
    tag: 'QUEUE',
  },
  gateway: {
    accentBorder: 'border-cyan-500/45 dark:border-cyan-400/45',
    selectedRing: 'ring-2 ring-cyan-500/70 shadow-lg shadow-cyan-500/15',
    badgeBg: 'bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300',
    iconBg: 'bg-cyan-600 text-white',
    headerTint: 'from-cyan-500/12 to-transparent',
    pillHover: 'hover:bg-cyan-500/15 hover:text-cyan-800 dark:hover:text-cyan-300',
    Icon: ShieldCheck,
    tag: 'GATEWAY',
  },
  client: {
    accentBorder: 'border-slate-400/50 dark:border-slate-500/50',
    selectedRing: 'ring-2 ring-slate-500/60 shadow-lg shadow-slate-500/15',
    badgeBg: 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200',
    iconBg: 'bg-slate-700 text-white dark:bg-slate-600',
    headerTint: 'from-slate-500/10 to-transparent',
    pillHover: 'hover:bg-slate-500/15 hover:text-slate-900 dark:hover:text-white',
    Icon: MonitorSmartphone,
    tag: 'CLIENT',
  },
  cloud: {
    accentBorder: 'border-sky-500/45 dark:border-sky-400/45',
    selectedRing: 'ring-2 ring-sky-500/70 shadow-lg shadow-sky-500/15',
    badgeBg: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    iconBg: 'bg-sky-600 text-white',
    headerTint: 'from-sky-500/12 to-transparent',
    pillHover: 'hover:bg-sky-500/15 hover:text-sky-700 dark:hover:text-sky-300',
    Icon: Cloud,
    tag: 'CLOUD',
  },
};

function NodeHandles() {
  const handleClass =
    '!bg-white dark:!bg-slate-900 !border-indigo-500 dark:!border-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150';
  return (
    <>
      <Handle id="top" type="source" position={Position.Top} className={handleClass} />
      <Handle id="right" type="source" position={Position.Right} className={handleClass} />
      <Handle id="bottom" type="source" position={Position.Bottom} className={handleClass} />
      <Handle id="left" type="source" position={Position.Left} className={handleClass} />
    </>
  );
}

interface VariantDropdownProps {
  kind: SystemNodeData['kind'];
  activeVariant?: string;
  currentLabel: string;
  currentTech?: string;
  cloudBadge?: string;
  onSelectVariant: (opt: ComponentVariantOption, cloudOverride?: string) => void;
  onSelectCloud: (cloud: string) => void;
  onApplyCustom: (name: string, tech: string, cloud: string) => void;
}

const CLOUD_TABS: CloudProviderTab[] = ['AWS', 'GCP', 'Azure'];

function VariantDropdown({
  kind,
  activeVariant,
  currentLabel,
  currentTech,
  cloudBadge,
  onSelectVariant,
  onSelectCloud,
  onApplyCustom,
}: VariantDropdownProps) {
  const initialTab: CloudProviderTab =
    cloudBadge === 'GCP' || cloudBadge === 'Azure' ? cloudBadge : 'AWS';
  const [cloudTab, setCloudTab] = useState<CloudProviderTab>(initialTab);
  const [filterText, setFilterText] = useState('');
  const [customName, setCustomName] = useState(currentLabel);
  const [customTech, setCustomTech] = useState(currentTech ?? '');
  const [customCloud, setCustomCloud] = useState(cloudBadge ?? '');

  const isCloudKind = kind === 'cloud';
  const rawOptions: (ComponentVariantOption | CloudPresetOption)[] = isCloudKind
    ? CLOUD_RESOURCE_PRESETS[cloudTab]
    : (COMPONENT_VARIANTS[kind as Exclude<SystemNodeData['kind'], 'cloud'>] ?? []);
  const q = filterText.trim().toLowerCase();
  const options = q
    ? rawOptions.filter(
        (opt) =>
          opt.name.toLowerCase().includes(q) ||
          opt.techBadge.toLowerCase().includes(q) ||
          opt.subtitle.toLowerCase().includes(q)
      )
    : rawOptions;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    onApplyCustom(trimmed, customTech.trim(), customCloud);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="nodrag nowheel absolute left-0 top-full z-50 mt-1.5 w-[276px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between px-1.5 py-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {isCloudKind ? 'Cloud Provider Resources' : `Select ${KIND_STYLES[kind].tag} Type`}
        </span>
      </div>

      {/* AWS / GCP / Azure Provider Tabs + Filter for Cloud Resource */}
      {isCloudKind && (
        <div className="mb-1.5 space-y-1.5">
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
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
            <input
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={`Filter ${cloudTab} services...`}
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-1 pl-6 pr-2 text-[11px] text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>
      )}

      <div className="max-h-[210px] space-y-0.5 overflow-y-auto">
        {options.map((opt) => {
          const OptIcon = VARIANT_ICONS[opt.iconKey];
          const providerName = 'provider' in opt ? opt.provider : undefined;
          const showCloudSvg = hasRealCloudIcon(opt.id, providerName);
          const isCurrent = activeVariant === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectVariant(opt, providerName)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition ${
                isCurrent
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {showCloudSvg ? (
                <div className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-md border border-slate-200/80 bg-white p-0.5 shadow-2xs dark:border-slate-700 dark:bg-slate-800">
                  <CloudServiceGlyph variant={opt.id} cloudBadge={providerName} className="h-4.5 w-4.5" />
                </div>
              ) : (
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                    isCurrent
                      ? KIND_STYLES[kind].iconBg
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <OptIcon className="h-3.5 w-3.5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-semibold">{opt.name}</span>
                  <span className="shrink-0 rounded bg-black/5 px-1.5 py-0.2 text-[9px] font-medium text-slate-500 dark:bg-white/10 dark:text-slate-400">
                    {opt.techBadge}
                  </span>
                </div>
                <div className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                  {opt.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Cloud / Infra Badge Quick Selector */}
      {!isCloudKind && (
        <div className="mt-1.5 border-t border-slate-100 px-1 pt-1.5 dark:border-slate-800">
          <div className="mb-1 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
            Cloud / Infra Tag
          </div>
          <div className="flex flex-wrap gap-1">
            {CLOUD_BADGES.map((cb) => {
              const active = (cloudBadge ?? '') === cb;
              return (
                <button
                  key={cb || 'none'}
                  type="button"
                  onClick={() => {
                    setCustomCloud(cb);
                    onSelectCloud(cb);
                  }}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {cb || 'None'}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Feature / Resource Creator (for anything not in presets) */}
      <form
        onSubmit={handleCustomSubmit}
        className="mt-2 space-y-1.5 border-t border-slate-100 px-1 pt-2 dark:border-slate-800"
      >
        <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
          Custom Resource / Feature
        </div>
        <div className="flex gap-1">
          <input
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Name (e.g. AWS Bedrock)"
            className="min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            value={customTech}
            onChange={(e) => setCustomTech(e.target.value)}
            placeholder="Tag"
            className="w-20 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
        <div className="flex items-center justify-between gap-1.5">
          <select
            value={customCloud}
            onChange={(e) => setCustomCloud(e.target.value)}
            className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1 text-[10px] text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">No Cloud</option>
            <option value="AWS">AWS</option>
            <option value="GCP">GCP</option>
            <option value="Azure">Azure</option>
            <option value="K8s">K8s</option>
          </select>
          <button
            type="submit"
            className="rounded-md bg-indigo-600 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-indigo-500"
          >
            Apply Custom
          </button>
        </div>
      </form>
    </div>
  );
}

export const SystemNode = memo(function SystemNode({ id, data, selected }: NodeProps<ArchNode>) {
  const nodeData = data as SystemNodeData;
  const updateNodeData = useBoardStore((s) => s.updateNodeData);
  const addSelfLoopEdge = useBoardStore((s) => s.addSelfLoopEdge);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const duplicateSelected = useBoardStore((s) => s.duplicateSelected);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const isSingleSelected = useBoardStore(selectIsSingleSelection);

  const [editingLabel, setEditingLabel] = useState(false);
  const [draftLabel, setDraftLabel] = useState(nodeData.label);
  const [menuOpen, setMenuOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editingLabel) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingLabel]);

  // Close inline dropdowns when clicking outside the node or deselecting
  useEffect(() => {
    if (!menuOpen && !specsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setSpecsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [menuOpen, specsOpen]);

  const startEditing = () => {
    setMenuOpen(false);
    setSpecsOpen(false);
    setDraftLabel(nodeData.label);
    setEditingLabel(true);
  };

  const commitLabel = () => {
    setEditingLabel(false);
    const trimmed = draftLabel.trim();
    if (trimmed && trimmed !== nodeData.label) {
      commitHistory();
      updateNodeData(id, { label: trimmed });
    } else {
      setDraftLabel(nodeData.label);
    }
  };

  const handleSelectVariant = (opt: ComponentVariantOption, cloudOverride?: string) => {
    commitHistory();
    updateNodeData(id, {
      variant: opt.id,
      label: opt.name,
      subtitle: opt.subtitle,
      techBadge: opt.techBadge,
      ...(cloudOverride ? { cloudBadge: cloudOverride } : {}),
    });
    setMenuOpen(false);
  };

  const handleSelectCloud = (cloud: string) => {
    commitHistory();
    updateNodeData(id, { cloudBadge: cloud });
  };

  const handleApplyCustom = (name: string, tech: string, cloud: string) => {
    commitHistory();
    updateNodeData(id, {
      variant: undefined,
      label: name,
      techBadge: tech,
      cloudBadge: cloud,
    });
    setMenuOpen(false);
  };

  const baseStyle = KIND_STYLES[nodeData.kind] ?? KIND_STYLES.service;
  const style =
    nodeData.kind === 'cloud' && nodeData.cloudBadge === 'AWS'
      ? {
          ...baseStyle,
          accentBorder: 'border-orange-500/45 dark:border-orange-400/45',
          selectedRing: 'ring-2 ring-orange-500/70 shadow-lg shadow-orange-500/15',
          badgeBg: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
          iconBg: 'bg-orange-500 text-white',
          headerTint: 'from-orange-500/12 to-transparent',
          tag: 'AWS',
        }
      : nodeData.kind === 'cloud' && nodeData.cloudBadge === 'GCP'
        ? {
            ...baseStyle,
            accentBorder: 'border-blue-500/45 dark:border-blue-400/45',
            selectedRing: 'ring-2 ring-blue-500/70 shadow-lg shadow-blue-500/15',
            badgeBg: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
            iconBg: 'bg-blue-600 text-white',
            headerTint: 'from-blue-500/12 to-transparent',
            tag: 'GCP',
          }
        : nodeData.kind === 'cloud' && nodeData.cloudBadge === 'Azure'
          ? {
              ...baseStyle,
              accentBorder: 'border-cyan-500/45 dark:border-cyan-400/45',
              selectedRing: 'ring-2 ring-cyan-500/70 shadow-lg shadow-cyan-500/15',
              badgeBg: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300',
              iconBg: 'bg-cyan-600 text-white',
              headerTint: 'from-cyan-500/12 to-transparent',
              tag: 'AZURE',
            }
          : baseStyle;

  const allCloudPresets = [
    ...CLOUD_RESOURCE_PRESETS.AWS,
    ...CLOUD_RESOURCE_PRESETS.GCP,
    ...CLOUD_RESOURCE_PRESETS.Azure,
  ];
  const variantOpt =
    nodeData.kind === 'cloud'
      ? allCloudPresets.find((v) => v.id === nodeData.variant)
      : COMPONENT_VARIANTS[nodeData.kind]?.find((v) => v.id === nodeData.variant);
  const Icon = variantOpt ? VARIANT_ICONS[variantOpt.iconKey] : style.Icon;
  const showCloudSvg = hasRealCloudIcon(nodeData.variant, nodeData.cloudBadge);
  const isDb = nodeData.kind === 'database';
  const isQueue = nodeData.kind === 'queue';

  const floatingToolbar = (
    <NodeToolbar
      isVisible={selected && isSingleSelected && !editingLabel}
      position={Position.Top}
      offset={8}
      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95"
    >
      <button
        type="button"
        onClick={() => {
          setSpecsOpen(false);
          setMenuOpen((o) => !o);
        }}
        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        title="Switch component variant"
      >
        <span>{style.tag}</span>
        <ChevronDown className="h-3 w-3 opacity-70" />
      </button>

      <button
        type="button"
        onClick={() => {
          setMenuOpen(false);
          setSpecsOpen((o) => !o);
        }}
        className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
          specsOpen
            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
        }`}
        title="Edit QPS, latency & trade-offs"
      >
        <SlidersHorizontal className="h-3 w-3" />
        <span>Specs</span>
      </button>

      <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />

      <button
        type="button"
        onClick={() => addSelfLoopEdge(id, 'right', 'bottom')}
        className="rounded-lg p-1 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        title="Add self-connect loop"
      >
        <RotateCw className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={duplicateSelected}
        className="rounded-lg p-1 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        title="Duplicate (Cmd/Ctrl+D)"
      >
        <Copy className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={deleteSelected}
        className="rounded-lg p-1 text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
        title="Delete"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </NodeToolbar>
  );

  const specsPopover = specsOpen && (
    <div
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="nodrag nowheel absolute left-0 top-full z-50 mt-1.5 w-[270px] space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-xl dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        Specs &amp; Trade-offs
      </div>
      <div>
        <label className="mb-0.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Subtitle / Role
        </label>
        <input
          value={nodeData.subtitle ?? ''}
          onChange={(e) => updateNodeData(id, { subtitle: e.target.value })}
          placeholder="e.g. Sharded by user_id"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <div>
          <label className="mb-0.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            QPS
          </label>
          <input
            value={nodeData.qps ?? ''}
            onChange={(e) => updateNodeData(id, { qps: e.target.value })}
            placeholder="12k RPS"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="mb-0.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Latency
          </label>
          <input
            value={nodeData.latency ?? ''}
            onChange={(e) => updateNodeData(id, { latency: e.target.value })}
            placeholder="8ms p99"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>
      <div>
        <label className="mb-0.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Consistency / CAP
        </label>
        <select
          value={nodeData.consistency ?? 'None'}
          onChange={(e) =>
            updateNodeData(id, { consistency: e.target.value as ConsistencyMode })
          }
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="None">None</option>
          <option value="Strong (CP)">Strong (CP)</option>
          <option value="Eventual (AP)">Eventual (AP)</option>
          <option value="Causal">Causal</option>
        </select>
      </div>
      <div>
        <label className="mb-0.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Trade-offs
        </label>
        <textarea
          rows={2}
          value={nodeData.tradeoffs ?? ''}
          onChange={(e) => updateNodeData(id, { tradeoffs: e.target.value })}
          placeholder="Why this design choice..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>
    </div>
  );

  // Classic Database Cylinder Shape (matching systemdesignboard.com style)
  if (isDb) {
    return (
      <div
        ref={rootRef}
        className={`group relative flex h-full w-full min-w-[184px] flex-col select-none transition-shadow ${
          selected
            ? 'drop-shadow-[0_10px_22px_rgba(16,185,129,0.22)]'
            : 'drop-shadow-sm hover:drop-shadow-md'
        }`}
      >
        <NodeResizer
          isVisible={selected && !editingLabel && !menuOpen && !specsOpen}
          minWidth={184}
          minHeight={108}
          lineClassName="!border-emerald-500/70"
          handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-emerald-500 !border-white dark:!border-slate-900"
        />
        {floatingToolbar}
        <NodeHandles />

        {/* Cylinder Top Rim */}
        <div
          className={`relative z-10 h-6 w-full shrink-0 rounded-[50%] border bg-gradient-to-b from-emerald-100 to-emerald-50 dark:from-emerald-950/90 dark:to-slate-900 ${
            selected
              ? 'border-emerald-500 ring-2 ring-emerald-500/40'
              : 'border-emerald-500/50 dark:border-emerald-400/45'
          }`}
        >
          <div className="absolute inset-x-3 top-1 flex items-center justify-between text-[9px] font-bold tracking-wider text-emerald-700 dark:text-emerald-300">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSpecsOpen(false);
                setMenuOpen((o) => !o);
              }}
              className="nodrag inline-flex items-center gap-0.5 rounded px-1 py-0.2 transition hover:bg-emerald-500/20"
              title="Click to switch Database type"
            >
              <span>DATABASE</span>
              <ChevronDown className="h-2.5 w-2.5" />
            </button>
            {nodeData.cloudBadge && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-600/15 px-1.5 py-0.2 text-[9px] font-semibold">
                <CloudProviderGlyph provider={nodeData.cloudBadge} className="h-2.5 w-2.5 shrink-0" />
                <span>{nodeData.cloudBadge}</span>
              </span>
            )}
          </div>
        </div>

        {/* Cylinder Body */}
        <div
          className={`-mt-3 flex flex-1 flex-col justify-between rounded-b-[22px] border border-t-0 bg-white px-3.5 pb-3.5 pt-5 dark:bg-slate-900 ${
            selected
              ? 'border-emerald-500 ring-2 ring-emerald-500/40'
              : 'border-emerald-500/50 dark:border-emerald-400/45'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {showCloudSvg ? (
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200/80 bg-white p-1 shadow-xs dark:border-emerald-500/30 dark:bg-slate-800">
                <CloudServiceGlyph variant={nodeData.variant} cloudBadge={nodeData.cloudBadge} className="h-5 w-5" />
              </div>
            ) : (
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
                <Icon className="h-4 w-4" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              {editingLabel ? (
                <input
                  ref={inputRef}
                  value={draftLabel}
                  onChange={(e) => setDraftLabel(e.target.value)}
                  onBlur={commitLabel}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitLabel();
                    if (e.key === 'Escape') {
                      setDraftLabel(nodeData.label);
                      setEditingLabel(false);
                    }
                  }}
                  className="nodrag w-full rounded border border-emerald-500 bg-white px-1.5 py-0.5 text-sm font-semibold text-slate-900 outline-none dark:bg-slate-800 dark:text-slate-100"
                />
              ) : (
                <div
                  onDoubleClick={startEditing}
                  title="Double-click to rename"
                  className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  {nodeData.label}
                </div>
              )}
              {nodeData.subtitle && (
                <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {nodeData.subtitle}
                </div>
              )}
            </div>
          </div>

          {(nodeData.techBadge ||
            (nodeData.consistency && nodeData.consistency !== 'None') ||
            nodeData.qps ||
            nodeData.latency) && (
            <div className="mt-2.5 flex flex-wrap gap-1">
              {nodeData.techBadge && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSpecsOpen(false);
                    setMenuOpen((o) => !o);
                  }}
                  className="nodrag inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                  title="Click to switch Database engine"
                >
                  {nodeData.techBadge}
                  <ChevronDown className="h-2.5 w-2.5 opacity-70" />
                </button>
              )}
              {nodeData.consistency && nodeData.consistency !== 'None' && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {nodeData.consistency}
                </span>
              )}
              {nodeData.latency && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {nodeData.latency}
                </span>
              )}
            </div>
          )}
        </div>

        {menuOpen && (
          <VariantDropdown
            kind={nodeData.kind}
            activeVariant={nodeData.variant}
            currentLabel={nodeData.label}
            currentTech={nodeData.techBadge}
            cloudBadge={nodeData.cloudBadge}
            onSelectVariant={handleSelectVariant}
            onSelectCloud={handleSelectCloud}
            onApplyCustom={handleApplyCustom}
          />
        )}
        {specsPopover}
      </div>
    );
  }

  // Standard System Box (Client, Gateway, Service, Cache, Queue, Cloud)
  return (
    <div
      ref={rootRef}
      className={`group relative flex h-full w-full min-w-[184px] flex-col select-none rounded-xl border bg-white text-left shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900 ${
        style.accentBorder
      } ${selected ? style.selectedRing : ''} ${
        isQueue ? 'rounded-r-2xl border-l-4 border-l-purple-500' : ''
      }`}
    >
      <NodeResizer
        isVisible={selected && !editingLabel && !menuOpen && !specsOpen}
        minWidth={184}
        minHeight={96}
        lineClassName="!border-indigo-500/70"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !bg-indigo-500 !border-white dark:!border-slate-900"
      />
      {floatingToolbar}
      <NodeHandles />

      {/* Top Type Header Strip with Clickable Category Label */}
      <div
        className={`flex shrink-0 items-center justify-between rounded-t-xl bg-gradient-to-r ${style.headerTint} border-b border-slate-100 px-2.5 py-1.5 dark:border-slate-800`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSpecsOpen(false);
            setMenuOpen((o) => !o);
          }}
          title={`Click to choose ${style.tag.toLowerCase()} options`}
          className={`nodrag inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-600 transition dark:text-slate-300 ${style.pillHover}`}
        >
          <span>{style.tag}</span>
          <ChevronDown className="h-3 w-3 opacity-75" />
        </button>

        <div className="flex items-center gap-1">
          {nodeData.cloudBadge && (
            <span className="inline-flex items-center gap-1 rounded bg-slate-900/5 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
              <CloudProviderGlyph provider={nodeData.cloudBadge} className="h-2.5 w-2.5 shrink-0" />
              <span>{nodeData.cloudBadge}</span>
            </span>
          )}
          {nodeData.techBadge && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSpecsOpen(false);
                setMenuOpen((o) => !o);
              }}
              title="Click to switch component type"
              className={`nodrag inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold transition hover:opacity-85 ${style.badgeBg}`}
            >
              <span>{nodeData.techBadge}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col justify-between px-3 py-2.5">
        <div className="flex items-start gap-2.5">
          {showCloudSvg ? (
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/85 bg-white p-1 shadow-xs dark:border-slate-700 dark:bg-slate-800">
              <CloudServiceGlyph variant={nodeData.variant} cloudBadge={nodeData.cloudBadge} className="h-5.5 w-5.5" />
            </div>
          ) : (
            <div
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg shadow-xs ${style.iconBg}`}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            {editingLabel ? (
              <input
                ref={inputRef}
                value={draftLabel}
                onChange={(e) => setDraftLabel(e.target.value)}
                onBlur={commitLabel}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitLabel();
                  if (e.key === 'Escape') {
                    setDraftLabel(nodeData.label);
                    setEditingLabel(false);
                  }
                }}
                className="nodrag w-full rounded border border-indigo-500 bg-white px-1.5 py-0.5 text-sm font-semibold text-slate-900 outline-none dark:bg-slate-800 dark:text-slate-100"
              />
            ) : (
              <div
                onDoubleClick={startEditing}
                title="Double-click to rename"
                className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                {nodeData.label}
              </div>
            )}
            {nodeData.subtitle && (
              <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {nodeData.subtitle}
              </div>
            )}
          </div>
        </div>

        {(nodeData.qps ||
          nodeData.latency ||
          (nodeData.consistency && nodeData.consistency !== 'None')) && (
          <div className="mt-2.5 flex flex-wrap gap-1 border-t border-slate-100 pt-2 dark:border-slate-800">
            {nodeData.qps && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {nodeData.qps}
              </span>
            )}
            {nodeData.latency && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {nodeData.latency}
              </span>
            )}
            {nodeData.consistency && nodeData.consistency !== 'None' && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {nodeData.consistency}
              </span>
            )}
          </div>
        )}
      </div>

      {menuOpen && (
        <VariantDropdown
          kind={nodeData.kind}
          activeVariant={nodeData.variant}
          currentLabel={nodeData.label}
          currentTech={nodeData.techBadge}
          cloudBadge={nodeData.cloudBadge}
          onSelectVariant={handleSelectVariant}
          onSelectCloud={handleSelectCloud}
          onApplyCustom={handleApplyCustom}
        />
      )}
      {specsPopover}
    </div>
  );
});
