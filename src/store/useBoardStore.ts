import {
  addEdge,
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
  isDocOpen: boolean;
  isCodeModalOpen: boolean;
  isShortcutsOpen: boolean;
  past: HistoryEntry[];
  future: HistoryEntry[];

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

  commitHistory: () => void;
  undo: () => void;
  redo: () => void;

  onNodesChange: (changes: NodeChangeset<ArchNode>) => void;
  onEdgesChange: (changes: EdgeChangeset<ArchEdge>) => void;
  onConnect: (connection: Connection) => void;

  placeComponentAt: (
    kind: ComponentKind,
    position: XYPosition,
    keepToolActive?: boolean,
    preset?: PlacementPreset
  ) => string;
  updateNodeData: (id: string, patch: Partial<ArchNodeData>) => void;
  updateEdgeData: (id: string, patch: Partial<SystemEdgeData>) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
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
    return {
      id,
      type: 'textNoteNode',
      position: { x: position.x - 130, y: position.y - 60 },
      style: { width: 280, height: 140 },
      data: {
        kind: 'textNote',
        accent: 'amber',
        html: '<p>Write smooth whiteboard notes, trade-offs, or capacity math...</p>',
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
  isDocOpen: false,
  isCodeModalOpen: false,
  isShortcutsOpen: false,
  past: [],
  future: [],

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

  setSelection: (selectedNodeId, selectedEdgeId) => set({ selectedNodeId, selectedEdgeId }),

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
    const newEdge: ArchEdge = {
      ...connection,
      id: makeId('edge'),
      type: 'systemEdge',
      data: {
        label: flowType === 'async' ? 'Async Event' : flowType === 'replication' ? 'Replica' : 'Request',
        flowType,
      },
    };
    const nextEdges = addEdge(newEdge, get().edges) as ArchEdge[];
    set({ edges: nextEdges });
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
    const { nodes } = get();
    const selected = nodes.filter((n) => n.selected);
    if (selected.length === 0) return;

    get().commitHistory();
    const idMap = new Map<string, string>();
    const clones: ArchNode[] = selected.map((n) => {
      const newId = makeId('dup');
      idMap.set(n.id, newId);
      return {
        ...structuredClone(n),
        id: newId,
        position: { x: n.position.x + 36, y: n.position.y + 36 },
        selected: true,
      };
    });

    const unselectedExisting = nodes.map((n) => ({ ...n, selected: false }));
    set({
      nodes: [...unselectedExisting, ...clones],
      selectedNodeId: clones[0]?.id ?? null,
    });
    persistBoard(get());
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
