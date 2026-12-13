import type { Edge, Node } from '@xyflow/react';

export type ComponentKind =
  | 'service'
  | 'database'
  | 'cache'
  | 'queue'
  | 'gateway'
  | 'client'
  | 'cloud'
  | 'group'
  | 'textNote'
  | 'flowStart'
  | 'flowProcess'
  | 'flowDecision'
  | 'flowData'
  | 'flowSubprocess'
  | 'seqLifeline'
  | 'seqBlock';

export type FlowShape = 'start' | 'process' | 'decision' | 'data' | 'subprocess';

export type SequenceBlockType = 'ALT' | 'LOOP' | 'OPT' | 'PAR' | 'CRITICAL';

export type EdgeFlowType = 'sync' | 'async' | 'replication' | 'off';

export type ConsistencyMode = 'None' | 'Strong (CP)' | 'Eventual (AP)' | 'Causal';

export type NoteAccent = 'slate' | 'amber' | 'indigo' | 'emerald' | 'rose';

export interface SystemNodeData extends Record<string, unknown> {
  kind: 'service' | 'database' | 'cache' | 'queue' | 'gateway' | 'client' | 'cloud';
  variant?: string;
  label: string;
  subtitle?: string;
  techBadge?: string;
  cloudBadge?: string;
  qps?: string;
  latency?: string;
  consistency?: ConsistencyMode;
  scaling?: string;
  tradeoffs?: string;
}

export interface FlowNodeData extends Record<string, unknown> {
  kind: 'flowStart' | 'flowProcess' | 'flowDecision' | 'flowData' | 'flowSubprocess';
  shape: FlowShape;
  label: string;
  subtitle?: string;
  accent: NoteAccent;
}

export interface SequenceLifelineData extends Record<string, unknown> {
  kind: 'seqLifeline';
  label: string;
  role?: string;
  accent: NoteAccent;
}

export interface SequenceBlockData extends Record<string, unknown> {
  kind: 'seqBlock';
  blockType: SequenceBlockType;
  condition: string;
  accent: NoteAccent;
}

export interface GroupBoundaryData extends Record<string, unknown> {
  kind: 'group';
  label: string;
  subtitle?: string;
  accent?: NoteAccent;
}

export interface TextNoteData extends Record<string, unknown> {
  kind: 'textNote';
  html: string;
  accent: NoteAccent;
  noteVariant?: 'note' | 'bullets' | 'numbered' | 'heading' | 'paragraph';
  fontSize?: number;
  autoFocus?: boolean;
}

export type ArchNodeData =
  | SystemNodeData
  | FlowNodeData
  | SequenceLifelineData
  | SequenceBlockData
  | GroupBoundaryData
  | TextNoteData;

export type ArchNode = Node<ArchNodeData>;

export interface SystemEdgeData extends Record<string, unknown> {
  label?: string;
  protocol?: string;
  flowType: EdgeFlowType;
  bidirectional?: boolean;
  offsetX?: number;
  offsetY?: number;
}

export type ArchEdge = Edge<SystemEdgeData>;

export interface InkStroke {
  id: string;
  points: [number, number, number][];
  color: string;
  size: number;
}

export interface PlacementPreset {
  variant?: string;
  label: string;
  subtitle?: string;
  techBadge?: string;
  cloudBadge?: string;
  noteHtml?: string;
  accent?: NoteAccent;
  noteVariant?: TextNoteData['noteVariant'];
  blockType?: SequenceBlockType;
}

export type ToolMode =
  | { type: 'select' }
  | { type: 'pan' }
  | { type: 'draw' }
  | { type: 'erase' }
  | { type: 'place'; kind: ComponentKind; preset?: PlacementPreset };

export type ThemeMode = 'light' | 'dark';

export interface BoardSnapshot {
  version: string;
  title: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  strokes: InkStroke[];
  designDocHtml: string;
}

export interface SavedBoardEntry {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  snapshot: BoardSnapshot;
}
