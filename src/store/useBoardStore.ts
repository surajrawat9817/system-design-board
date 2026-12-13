import {
  addEdge,
  reconnectEdge,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
  type XYPosition,
} from '@xyflow/react';
import { create } from 'zustand';
import { BOARD_TEMPLATES, COMPONENT_CATALOG, INK_COLORS } from '../data/catalog';
import type {
  ArchEdge,
  ArchNode,
  ArchNodeData,
  BoardSnapshot,
  ComponentKind,
  EdgeFlowType,
  InkStroke,
  PlacementPreset,
  SystemEdgeData,
  ThemeMode,
  ToolMode,
} from '../types/board';

const STORAGE_KEY = 'archcraft_board_v1';
const THEME_KEY = 'archcraft_theme_v1';
const MAX_HISTORY = 40;

interface HistoryEntry {
  nodes: ArchNode[];
  edges: ArchEdge[];
  strokes: InkStroke[];
}

interface ClipboardPayload {
  nodes: ArchNode[];
  edges: ArchEdge[];
  pasteCount: number;
  fromCut: boolean;
}

export interface ViewportBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

interface BoardState {
  title: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  strokes: InkStroke[];
  designDocHtml: string;
  theme: ThemeMode;
  snapToGrid: boolean;
  toolMode: ToolMode;
  edgeFlowDefault: EdgeFlowType;
  inkColor: string;
  inkSize: number;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  editingEdgeId: string | null;
  isDocOpen: boolean;
  isCodeModalOpen: boolean;
  isShortcutsOpen: boolean;
  past: HistoryEntry[];
  future: HistoryEntry[];
  clipboard: ClipboardPayload | null;

  setTitle: (title: string) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleSnap: () => void;
  setToolMode: (mode: ToolMode) => void;
  setEdgeFlowDefault: (flow: EdgeFlowType) => void;
  setInkColor: (color: string) => void;
  setInkSize: (size: number) => void;
  setDocOpen: (open: boolean) => void;
  setCodeModalOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setDesignDocHtml: (html: string) => void;
  setSelection: (nodeId: string | null, edgeId: string | null) => void;
  setEditingEdgeId: (id: string | null) => void;
  selectOnlyEdge: (id: string, openEditor?: boolean) => void;

  commitHistory: () => void;
  undo: () => void;
  redo: () => void;

  onNodesChange: (changes: NodeChangeset<ArchNode>) => void;
  onEdgesChange: (changes: EdgeChangeset<ArchEdge>) => void;
  onConnect: (connection: Connection) => void;
  onReconnect: (oldEdge: ArchEdge, newConnection: Connection) => void;
  addSelfLoopEdge: (nodeId: string, sourceHandle?: string, targetHandle?: string) => void;

  placeComponentAt: (
    kind: ComponentKind,
    position: XYPosition,
    keepToolActive?: boolean,
    preset?: PlacementPreset
  ) => string;
  updateNodeData: (id: string, patch: Partial<ArchNodeData>) => void;
  growNodeHeight: (id: string, deltaHeight: number) => void;
  extendLifelines: (targetId: string | 'all', deltaHeight: number) => void;
  updateEdgeData: (id: string, patch: Partial<SystemEdgeData>) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  copySelected: () => boolean;
  cutSelected: () => boolean;
  pasteClipboard: (viewportBounds?: ViewportBounds) => boolean;
  nudgeSelected: (dx: number, dy: number) => void;

  addStroke: (stroke: InkStroke) => void;
  removeStroke: (id: string) => void;
  clearStrokes: () => void;

  loadSnapshot: (snapshot: BoardSnapshot) => void;
  mergeDiagramElements: (nodes: ArchNode[], edges: ArchEdge[]) => void;
  exportSnapshot: () => BoardSnapshot;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function cloneHistory(nodes: ArchNode[], edges: ArchEdge[], strokes: InkStroke[]): HistoryEntry {
  return {
    nodes: structuredClone(nodes),
    edges: structuredClone(edges),
    strokes: structuredClone(strokes),
  };
}

function getSelectedSubgraph(
  nodes: ArchNode[],
  edges: ArchEdge[]
): { selectedNodes: ArchNode[]; internalEdges: ArchEdge[]; selectedIds: Set<string> } | null {
  const selectedNodes = nodes.filter((n) => n.selected);
  if (selectedNodes.length === 0) return null;
  const selectedIds = new Set(selectedNodes.map((n) => n.id));
  const internalEdges = edges.filter(
    (e) => selectedIds.has(e.source) && selectedIds.has(e.target)
  );
  return { selectedNodes, internalEdges, selectedIds };
}

function appendClonedSelection(
  nodes: ArchNode[],
  edges: ArchEdge[],
  clonedNodes: ArchNode[],
  clonedEdges: ArchEdge[]
) {
  return {
    nodes: [...nodes.map((n) => (n.selected ? { ...n, selected: false } : n)), ...clonedNodes],
    edges: [...edges.map((e) => (e.selected ? { ...e, selected: false } : e)), ...clonedEdges],
    selectedNodeId: clonedNodes[0]?.id ?? null,
    selectedEdgeId: null,
  };
}

/**
 * Clones a selection of nodes and any internal edges connecting them,
 * assigning fresh IDs, remapping parent/edge references, and offsetting positions.
 */
function cloneElements(
  sourceNodes: ArchNode[],
  sourceEdges: ArchEdge[],
  dx: number,
  dy: number,
  idPrefix: string
): { clonedNodes: ArchNode[]; clonedEdges: ArchEdge[] } {
  const idMap = new Map<string, string>();
  for (const n of sourceNodes) {
    idMap.set(n.id, makeId(idPrefix));
  }

  const clonedNodes: ArchNode[] = sourceNodes.map((n) => {
    const copy = structuredClone(n);
    copy.id = idMap.get(n.id)!;
    const hasCopiedParent = Boolean(copy.parentId && idMap.has(copy.parentId));
    if (copy.parentId) {
      if (hasCopiedParent) {
        copy.parentId = idMap.get(copy.parentId);
      } else {
        delete copy.parentId;
      }
    }
    if (!hasCopiedParent) {
      copy.position = { x: copy.position.x + dx, y: copy.position.y + dy };
    }
    if (copy.data.kind === 'textNote') {
      copy.data.autoFocus = false;
    }
    copy.selected = true;
    return copy;
  });

  const clonedEdges: ArchEdge[] = sourceEdges
    .filter((e) => idMap.has(e.source) && idMap.has(e.target))
    .map((e) => {
      const copy = structuredClone(e);
      copy.id = makeId('edge');
      copy.source = idMap.get(e.source)!;
      copy.target = idMap.get(e.target)!;
      copy.selected = false;
      return copy;
    });

  return { clonedNodes, clonedEdges };
}

function computePasteOffset(
  clipboard: ClipboardPayload,
  viewportBounds?: ViewportBounds
): { dx: number; dy: number } {
  const step = 36;
  const nextCount = clipboard.pasteCount + 1;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of clipboard.nodes) {
    const w =
      n.measured?.width ?? (typeof n.style?.width === 'number' ? n.style.width : n.width ?? 228);
    const h =
      n.measured?.height ?? (typeof n.style?.height === 'number' ? n.style.height : n.height ?? 100);
    minX = Math.min(minX, n.position.x);
    minY = Math.min(minY, n.position.y);
    maxX = Math.max(maxX, n.position.x + w);
    maxY = Math.max(maxY, n.position.y + h);
  }

  const intersectsViewport =
    !viewportBounds ||
    (maxX >= viewportBounds.minX &&
      minX <= viewportBounds.maxX &&
      maxY >= viewportBounds.minY &&
      minY <= viewportBounds.maxY);

  if (intersectsViewport) {
    const multiplier = clipboard.fromCut ? clipboard.pasteCount : nextCount;
    return { dx: step * multiplier, dy: step * multiplier };
  }

  const boxCx = (minX + maxX) / 2;
  const boxCy = (minY + maxY) / 2;
  const viewCx = (viewportBounds.minX + viewportBounds.maxX) / 2;
  const viewCy = (viewportBounds.minY + viewportBounds.maxY) / 2;
  const cascade = step * (nextCount - 1);
  return {
    dx: Math.round(viewCx - boxCx + cascade),
    dy: Math.round(viewCy - boxCy + cascade),
  };
}

function loadInitialBoard(): BoardSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BoardSnapshot;
      if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to starter template if localStorage is unavailable or corrupt
  }
  return structuredClone(BOARD_TEMPLATES[0].snapshot);
}

function loadInitialTheme(): ThemeMode {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'dark' || t === 'light') return t;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function persistBoard(state: Pick<BoardState, 'title' | 'nodes' | 'edges' | 'strokes' | 'designDocHtml'>) {
  try {
    const payload: BoardSnapshot = {
      version: '1.0.0',
      title: state.title,
      nodes: state.nodes,
      edges: state.edges,
      strokes: state.strokes,
      designDocHtml: state.designDocHtml,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota/storage errors
  }
}

export function createNodeForKind(
  kind: ComponentKind,
  position: XYPosition,
  preset?: PlacementPreset
): ArchNode {
  const catalogItem = COMPONENT_CATALOG.find((item) => item.kind === kind);
  const id = makeId(kind === 'textNote' ? 'note' : kind === 'group' ? 'group' : 'node');

  if (kind === 'group') {
    return {
      id,
      type: 'groupBoundaryNode',
      position: { x: position.x - 160, y: position.y - 110 },
      zIndex: -1,
      style: { width: 360, height: 240 },
      data: {
        kind: 'group',
        label: catalogItem?.defaultTitle ?? 'Service Cluster',
        subtitle: catalogItem?.defaultSubtitle ?? 'us-east-1',
        accent: 'indigo',
      },
    };
  }

  if (kind === 'textNote') {
    const nv = preset?.noteVariant ?? 'note';
    const isDirectText = nv === 'heading' || nv === 'paragraph';
    return {
      id,
      type: 'textNoteNode',
      position: {
        x: position.x - (isDirectText ? 120 : 130),
        y: position.y - (nv === 'heading' ? 28 : 44),
      },
      style: {
        width: nv === 'heading' ? 300 : nv === 'paragraph' ? 280 : 280,
        height: nv === 'heading' ? 64 : nv === 'paragraph' ? 96 : 150,
      },
      data: {
        kind: 'textNote',
        accent: preset?.accent ?? (isDirectText ? 'slate' : 'amber'),
        noteVariant: nv,
        autoFocus: true,
        html:
          preset?.noteHtml ??
          '<p></p>',
      },
    };
  }

  if (
    kind === 'flowStart' ||
    kind === 'flowProcess' ||
    kind === 'flowDecision' ||
    kind === 'flowData' ||
    kind === 'flowSubprocess'
  ) {
    const shapeMap = {
      flowStart: 'start',
      flowProcess: 'process',
      flowDecision: 'decision',
      flowData: 'data',
      flowSubprocess: 'subprocess',
    } as const;
    const isDecision = kind === 'flowDecision';
    return {
      id,
      type: 'flowNode',
      position: { x: position.x - 95, y: position.y - (isDecision ? 58 : 36) },
      style: {
        width: isDecision ? 180 : 200,
        height: isDecision ? 116 : 72,
      },
      data: {
        kind,
        shape: shapeMap[kind],
        label: preset?.label ?? catalogItem?.defaultTitle ?? 'Step',
        subtitle: preset?.subtitle ?? catalogItem?.defaultSubtitle,
        accent:
          kind === 'flowStart'
            ? 'emerald'
            : kind === 'flowDecision'
              ? 'amber'
              : 'indigo',
      },
    };
  }

  if (kind === 'seqLifeline') {
    return {
      id,
      type: 'sequenceLifelineNode',
      position: { x: position.x - 78, y: position.y - 30 },
      style: { width: 156, height: 380 },
      data: {
        kind: 'seqLifeline',
        label: preset?.label ?? catalogItem?.defaultTitle ?? 'Service Actor',
        role: preset?.subtitle ?? 'Participant',
        accent: 'indigo',
      },
    };
  }

  if (kind === 'seqBlock') {
    return {
      id,
      type: 'sequenceBlockNode',
      position: { x: position.x - 190, y: position.y - 80 },
      zIndex: -1,
      style: { width: 380, height: 170 },
      data: {
        kind: 'seqBlock',
        blockType: preset?.blockType ?? 'ALT',
        condition: 'condition',
        accent: 'indigo',
      },
    };
  }

  return {
    id,
    type: 'systemNode',
    position: { x: position.x - 114, y: position.y - 48 },
    style: { width: 228 },
    data: {
      kind,
      variant: preset?.variant ?? (kind === 'cloud' ? 'aws-lambda' : undefined),
      label: preset?.label ?? catalogItem?.defaultTitle ?? 'Component',
      subtitle: preset?.subtitle ?? catalogItem?.defaultSubtitle ?? '',
      techBadge: preset?.techBadge ?? catalogItem?.defaultTech ?? '',
      cloudBadge: preset?.cloudBadge ?? catalogItem?.defaultCloud ?? '',
      consistency: 'None',
    },
  };
}

const initialBoard = loadInitialBoard();
const initialTheme = loadInitialTheme();

export const useBoardStore = create<BoardState>((set, get) => ({
  title: initialBoard.title,
  nodes: initialBoard.nodes,
  edges: initialBoard.edges,
  strokes: initialBoard.strokes ?? [],
  designDocHtml: initialBoard.designDocHtml ?? '',
  theme: initialTheme,
  snapToGrid: true,
  toolMode: { type: 'select' },
  edgeFlowDefault: 'sync',
  inkColor: INK_COLORS[0],
  inkSize: 4,
  selectedNodeId: null,
  selectedEdgeId: null,
  editingEdgeId: null,
  isDocOpen: false,
  isCodeModalOpen: false,
  isShortcutsOpen: false,
  past: [],
  future: [],
  clipboard: null,

  setTitle: (title) => {
    set({ title });
    persistBoard({ ...get(), title });
  },

  setTheme: (theme) => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    get().setTheme(next);
  },

  toggleSnap: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  setToolMode: (toolMode) => set({ toolMode }),
  setEdgeFlowDefault: (edgeFlowDefault) => set({ edgeFlowDefault }),
  setInkColor: (inkColor) => set({ inkColor }),
  setInkSize: (inkSize) => set({ inkSize }),
  setDocOpen: (isDocOpen) => set({ isDocOpen }),
  setCodeModalOpen: (isCodeModalOpen) => set({ isCodeModalOpen }),
  setShortcutsOpen: (isShortcutsOpen) => set({ isShortcutsOpen }),

  setDesignDocHtml: (designDocHtml) => {
    set({ designDocHtml });
    persistBoard({ ...get(), designDocHtml });
  },

  setSelection: (selectedNodeId, selectedEdgeId) =>
    set((s) => ({
      selectedNodeId,
      selectedEdgeId,
      editingEdgeId: selectedEdgeId && s.editingEdgeId === selectedEdgeId ? s.editingEdgeId : null,
    })),

  setEditingEdgeId: (editingEdgeId) => set({ editingEdgeId }),

  selectOnlyEdge: (id, openEditor = false) =>
    set((s) => ({
      nodes: s.nodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
      edges: s.edges.map((e) =>
        e.id === id ? (e.selected ? e : { ...e, selected: true }) : e.selected ? { ...e, selected: false } : e
      ),
      selectedNodeId: null,
      selectedEdgeId: id,
      editingEdgeId: openEditor ? id : s.editingEdgeId === id ? id : null,
    })),

  commitHistory: () => {
    const { nodes, edges, strokes, past } = get();
    const entry = cloneHistory(nodes, edges, strokes);
    set({
      past: [...past.slice(-(MAX_HISTORY - 1)), entry],
      future: [],
    });
  },

  undo: () => {
    const { past, future, nodes, edges, strokes } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    const current = cloneHistory(nodes, edges, strokes);
    set({
      nodes: prev.nodes,
      edges: prev.edges,
      strokes: prev.strokes,
      past: past.slice(0, -1),
      future: [current, ...future.slice(0, MAX_HISTORY - 1)],
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    persistBoard(get());
  },

  redo: () => {
    const { past, future, nodes, edges, strokes } = get();
    if (future.length === 0) return;
    const next = future[0];
    const current = cloneHistory(nodes, edges, strokes);
    set({
      nodes: next.nodes,
      edges: next.edges,
      strokes: next.strokes,
      past: [...past.slice(-(MAX_HISTORY - 1)), current],
      future: future.slice(1),
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    persistBoard(get());
  },

  onNodesChange: (changes) => {
    const hasDelete = changes.getByType('remove').length > 0;
    if (hasDelete) {
      get().commitHistory();
    }
    const nextNodes = changes.applyTo(get().nodes);
    const selectedNode = nextNodes.find((n) => n.selected);
    set((s) => ({
      nodes: nextNodes,
      selectedNodeId: selectedNode ? selectedNode.id : hasDelete ? null : s.selectedNodeId,
    }));
    persistBoard(get());
  },

  onEdgesChange: (changes) => {
    const hasDelete = changes.getByType('remove').length > 0;
    if (hasDelete) {
      get().commitHistory();
    }
    const nextEdges = changes.applyTo(get().edges);
    const selectedEdge = nextEdges.find((e) => e.selected);
    set((s) => ({
      edges: nextEdges,
      selectedEdgeId: selectedEdge ? selectedEdge.id : hasDelete ? null : s.selectedEdgeId,
    }));
    persistBoard(get());
  },

  onConnect: (connection) => {
    get().commitHistory();
    const flowType = get().edgeFlowDefault;
    const isSelf = connection.source === connection.target;
    const newEdge: ArchEdge = {
      ...connection,
      id: makeId('edge'),
      type: 'systemEdge',
      data: {
        label:
          flowType === 'off'
            ? ''
            : isSelf
              ? 'Self Call'
              : flowType === 'async'
                ? 'Async Event'
                : flowType === 'replication'
                  ? 'Replica'
                  : 'Request',
        flowType,
      },
    };
    const nextEdges = addEdge(newEdge, get().edges) as ArchEdge[];
    set({ edges: nextEdges });
    persistBoard(get());
  },

  onReconnect: (oldEdge, newConnection) => {
    get().commitHistory();
    const nextEdges = reconnectEdge(oldEdge, newConnection, get().edges) as ArchEdge[];
    set({ edges: nextEdges });
    persistBoard(get());
  },

  addSelfLoopEdge: (nodeId, sourceHandle = 'right', targetHandle = 'bottom') => {
    get().commitHistory();
    const flowType = get().edgeFlowDefault;
    const newEdge: ArchEdge = {
      id: makeId('self'),
      source: nodeId,
      target: nodeId,
      sourceHandle,
      targetHandle,
      type: 'systemEdge',
      selected: true,
      data: {
        label: flowType === 'off' ? '' : 'Self Call',
        flowType,
      },
    };
    const clearedEdges = get().edges.map((e) => (e.selected ? { ...e, selected: false } : e));
    set({
      edges: [...clearedEdges, newEdge],
      selectedEdgeId: newEdge.id,
    });
    persistBoard(get());
  },

  placeComponentAt: (kind, position, keepToolActive = false, preset) => {
    get().commitHistory();
    const newNode = createNodeForKind(kind, position, preset);
    const cleared = get().nodes.map((n) => (n.selected ? { ...n, selected: false } : n));
    const clearedEdges = get().edges.map((e) => (e.selected ? { ...e, selected: false } : e));
    const placed: ArchNode = { ...newNode, selected: true };
    set({
      nodes: [...cleared, placed],
      edges: clearedEdges,
      selectedNodeId: placed.id,
      selectedEdgeId: null,
      // Auto-reset to Select mode after one-shot placement so clicking the canvas never spawns extra boxes
      toolMode: keepToolActive ? { type: 'place', kind, preset } : { type: 'select' },
    });
    persistBoard(get());
    return placed.id;
  },

  updateNodeData: (id, patch) => {
    const nextNodes = get().nodes.map((node) =>
      node.id === id
        ? { ...node, data: { ...node.data, ...patch } as ArchNodeData }
        : node
    );
    set({ nodes: nextNodes });
    persistBoard(get());
  },

  growNodeHeight: (id, deltaHeight) => {
    if (deltaHeight <= 0) return;
    const nextNodes = get().nodes.map((node) => {
      if (node.id !== id) return node;
      const currentH =
        typeof node.style?.height === 'number'
          ? node.style.height
          : (node.height ?? 96);
      const nextH = Math.ceil(currentH + deltaHeight);
      return {
        ...node,
        height: nextH,
        style: { ...node.style, height: nextH },
      };
    });
    set({ nodes: nextNodes });
    persistBoard(get());
  },

  extendLifelines: (targetId, deltaHeight) => {
    get().commitHistory();
    const nextNodes = get().nodes.map((node) => {
      const shouldGrow =
        targetId === 'all'
          ? node.type === 'sequenceLifelineNode'
          : node.id === targetId;
      if (!shouldGrow) return node;
      const currentH =
        typeof node.style?.height === 'number'
          ? node.style.height
          : (node.height ?? 380);
      const nextH = Math.max(220, currentH + deltaHeight);
      return {
        ...node,
        height: nextH,
        style: { ...node.style, height: nextH },
      };
    });
    set({ nodes: nextNodes });
    persistBoard(get());
  },

  updateEdgeData: (id, patch) => {
    const nextEdges = get().edges.map((edge) =>
      edge.id === id
        ? {
            ...edge,
            data: {
              flowType: 'sync',
              ...edge.data,
              ...patch,
            } as SystemEdgeData,
          }
        : edge
    );
    set({ edges: nextEdges });
    persistBoard(get());
  },

  deleteSelected: () => {
    const { nodes, edges } = get();
    const selectedNodeIds = new Set(nodes.filter((n) => n.selected).map((n) => n.id));
    const selectedEdgeIds = new Set(edges.filter((e) => e.selected).map((e) => e.id));
    if (selectedNodeIds.size === 0 && selectedEdgeIds.size === 0) return;

    get().commitHistory();
    const nextNodes = nodes.filter((n) => !selectedNodeIds.has(n.id));
    const nextEdges = edges.filter(
      (e) =>
        !selectedEdgeIds.has(e.id) &&
        !selectedNodeIds.has(e.source) &&
        !selectedNodeIds.has(e.target)
    );
    set({
      nodes: nextNodes,
      edges: nextEdges,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    persistBoard(get());
  },

  duplicateSelected: () => {
    const { nodes, edges } = get();
    const selection = getSelectedSubgraph(nodes, edges);
    if (!selection) return;

    get().commitHistory();
    const { clonedNodes, clonedEdges } = cloneElements(
      selection.selectedNodes,
      selection.internalEdges,
      36,
      36,
      'dup'
    );

    set(appendClonedSelection(nodes, edges, clonedNodes, clonedEdges));
    persistBoard(get());
  },

  copySelected: () => {
    const { nodes, edges } = get();
    const selection = getSelectedSubgraph(nodes, edges);
    if (!selection) return false;

    set({
      clipboard: {
        nodes: structuredClone(selection.selectedNodes),
        edges: structuredClone(selection.internalEdges),
        pasteCount: 0,
        fromCut: false,
      },
    });
    return true;
  },

  cutSelected: () => {
    const { nodes, edges } = get();
    const selection = getSelectedSubgraph(nodes, edges);
    if (!selection) return false;

    const { selectedNodes, internalEdges, selectedIds } = selection;
    get().commitHistory();
    set({
      clipboard: {
        nodes: structuredClone(selectedNodes),
        edges: structuredClone(internalEdges),
        pasteCount: 0,
        fromCut: true,
      },
      nodes: nodes.filter((n) => !selectedIds.has(n.id)),
      edges: edges.filter((e) => !selectedIds.has(e.source) && !selectedIds.has(e.target)),
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    persistBoard(get());
    return true;
  },

  pasteClipboard: (viewportBounds) => {
    const { clipboard, nodes, edges } = get();
    if (!clipboard || clipboard.nodes.length === 0) return false;

    get().commitHistory();
    const nextCount = clipboard.pasteCount + 1;
    const { dx, dy } = computePasteOffset(clipboard, viewportBounds);
    const { clonedNodes, clonedEdges } = cloneElements(
      clipboard.nodes,
      clipboard.edges,
      dx,
      dy,
      'paste'
    );

    set({
      clipboard: { ...clipboard, pasteCount: nextCount },
      ...appendClonedSelection(nodes, edges, clonedNodes, clonedEdges),
      toolMode: { type: 'select' },
    });
    persistBoard(get());
    return true;
  },

  nudgeSelected: (dx, dy) => {
    const { nodes } = get();
    const hasSelected = nodes.some((n) => n.selected);
    if (!hasSelected) return;
    const nextNodes = nodes.map((n) =>
      n.selected
        ? { ...n, position: { x: n.position.x + dx, y: n.position.y + dy } }
        : n
    );
    set({ nodes: nextNodes });
    persistBoard(get());
  },

  addStroke: (stroke) => {
    get().commitHistory();
    set((s) => ({ strokes: [...s.strokes, stroke] }));
    persistBoard(get());
  },

  removeStroke: (id) => {
    get().commitHistory();
    set((s) => ({ strokes: s.strokes.filter((st) => st.id !== id) }));
    persistBoard(get());
  },

  clearStrokes: () => {
    if (get().strokes.length === 0) return;
    get().commitHistory();
    set({ strokes: [] });
    persistBoard(get());
  },

  loadSnapshot: (snapshot) => {
    get().commitHistory();
    set({
      title: snapshot.title || 'Untitled System Design',
      nodes: structuredClone(snapshot.nodes),
      edges: structuredClone(snapshot.edges),
      strokes: structuredClone(snapshot.strokes ?? []),
      designDocHtml: snapshot.designDocHtml ?? '',
      selectedNodeId: null,
      selectedEdgeId: null,
      toolMode: { type: 'select' },
    });
    persistBoard(get());
  },

  mergeDiagramElements: (newNodes, newEdges) => {
    get().commitHistory();
    set((s) => ({
      nodes: [...s.nodes.map((n) => ({ ...n, selected: false })), ...newNodes],
      edges: [...s.edges, ...newEdges],
      toolMode: { type: 'select' },
    }));
    persistBoard(get());
  },

  exportSnapshot: () => {
    const { title, nodes, edges, strokes, designDocHtml } = get();
    return {
      version: '1.0.0',
      title,
      nodes,
      edges,
      strokes,
      designDocHtml,
    };
  },
}));

export function selectIsSingleSelection(s: { nodes: ArchNode[]; edges: ArchEdge[] }): boolean {
  let count = 0;
  for (const n of s.nodes) {
    if (n.selected && ++count > 1) return false;
  }
  for (const e of s.edges) {
    if (e.selected && ++count > 1) return false;
  }
  return count === 1;
}
