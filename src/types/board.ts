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
  | 'textNote';

export type EdgeFlowType = 'sync' | 'async' | 'replication';

export type ConsistencyMode = 'None' | 'Strong (CP)' | 'Eventual (AP)' | 'Causal';

export type NoteAccent = 'slate' | 'amber' | 'indigo' | 'emerald' | 'rose';

export interface SystemNodeData extends Record<string, unknown> {
  kind: Exclude<ComponentKind, 'group' | 'textNote'>;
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
}

export type ArchNodeData = SystemNodeData | GroupBoundaryData | TextNoteData;

export type ArchNode = Node<ArchNodeData>;

export interface SystemEdgeData extends Record<string, unknown> {
  label?: string;
  protocol?: string;
  flowType: EdgeFlowType;
  bidirectional?: boolean;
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
