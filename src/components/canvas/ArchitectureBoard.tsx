import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type EdgeTypes,
  type NodeTypes,
} from '@xyflow/react';
import {
  Eraser,
  Grid,
  Hand,
  MousePointer2,
  PenTool,
  Redo2,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { COMPONENT_CATALOG, INK_COLORS } from '../../data/catalog';
import { useBoardStore, type ViewportBounds } from '../../store/useBoardStore';
import type { ComponentKind, PlacementPreset } from '../../types/board';
import { EdgePortalContext } from '../edges/EdgePortalContext';
import { SystemEdge } from '../edges/SystemEdge';
import { FlowNode } from '../nodes/FlowNode';
import { GroupBoundaryNode } from '../nodes/GroupBoundaryNode';
import { SequenceFrameNode } from '../nodes/SequenceFrameNode';
import { SequenceLifelineNode } from '../nodes/SequenceLifelineNode';
import { SystemNode } from '../nodes/SystemNode';
import { TextNoteNode } from '../nodes/TextNoteNode';
import { InkOverlay } from './InkOverlay';

const nodeTypes: NodeTypes = {
  systemNode: SystemNode,
  groupBoundaryNode: GroupBoundaryNode,
  textNoteNode: TextNoteNode,
  flowNode: FlowNode,
  sequenceLifelineNode: SequenceLifelineNode,
  sequenceBlockNode: SequenceFrameNode,
};

const edgeTypes: EdgeTypes = {
  systemEdge: SystemEdge,
};

interface ArchitectureBoardProps {
  boardRef: React.RefObject<HTMLDivElement | null>;
}

export function ArchitectureBoard({ boardRef }: ArchitectureBoardProps) {
  const { screenToFlowPosition } = useReactFlow();
  const [edgePortalEl, setEdgePortalEl] = useState<HTMLDivElement | null>(null);

  const nodes = useBoardStore((s) => s.nodes);
  const edges = useBoardStore((s) => s.edges);
  const theme = useBoardStore((s) => s.theme);
  const snapToGrid = useBoardStore((s) => s.snapToGrid);
  const toggleSnap = useBoardStore((s) => s.toggleSnap);
  const toolMode = useBoardStore((s) => s.toolMode);
  const setToolMode = useBoardStore((s) => s.setToolMode);
  const onNodesChange = useBoardStore((s) => s.onNodesChange);
  const onEdgesChange = useBoardStore((s) => s.onEdgesChange);
  const onConnect = useBoardStore((s) => s.onConnect);
  const onReconnect = useBoardStore((s) => s.onReconnect);
  const commitHistory = useBoardStore((s) => s.commitHistory);
  const placeComponentAt = useBoardStore((s) => s.placeComponentAt);
  const setSelection = useBoardStore((s) => s.setSelection);
  const setEditingEdgeId = useBoardStore((s) => s.setEditingEdgeId);
  const undo = useBoardStore((s) => s.undo);
  const redo = useBoardStore((s) => s.redo);
  const past = useBoardStore((s) => s.past);
  const future = useBoardStore((s) => s.future);
  const duplicateSelected = useBoardStore((s) => s.duplicateSelected);
  const copySelected = useBoardStore((s) => s.copySelected);
  const cutSelected = useBoardStore((s) => s.cutSelected);
  const pasteClipboard = useBoardStore((s) => s.pasteClipboard);
  const deleteSelected = useBoardStore((s) => s.deleteSelected);
  const nudgeSelected = useBoardStore((s) => s.nudgeSelected);
  const inkColor = useBoardStore((s) => s.inkColor);
  const setInkColor = useBoardStore((s) => s.setInkColor);
  const inkSize = useBoardStore((s) => s.inkSize);
  const setInkSize = useBoardStore((s) => s.setInkSize);
  const strokes = useBoardStore((s) => s.strokes);
  const clearStrokes = useBoardStore((s) => s.clearStrokes);
  const isCodeModalOpen = useBoardStore((s) => s.isCodeModalOpen);
  const isShortcutsOpen = useBoardStore((s) => s.isShortcutsOpen);
  const isHistoryOpen = useBoardStore((s) => s.isHistoryOpen);
  const setShortcutsOpen = useBoardStore((s) => s.setShortcutsOpen);
  const setHistoryOpen = useBoardStore((s) => s.setHistoryOpen);

  // Global keyboard shortcuts (disabled while typing inside inputs or Tiptap)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          Boolean(target.closest('[contenteditable="true"]')));

      if (e.key === 'Escape') {
        setToolMode({ type: 'select' });
        setEditingEdgeId(null);
        setShortcutsOpen(false);
        setHistoryOpen(false);
        return;
      }

      if (isEditingText || isCodeModalOpen || isShortcutsOpen || isHistoryOpen) return;

      const meta = (e.metaKey || e.ctrlKey) && !e.altKey;
      const lower = e.key.toLowerCase();
      if (meta && lower === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (meta && lower === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (meta && lower === 'c') {
        const hasDomSelection = Boolean(window.getSelection()?.toString());
        if (hasDomSelection && !target?.closest('.react-flow')) {
          return;
        }
        if (copySelected()) {
          e.preventDefault();
        }
        return;
      }
      if (meta && lower === 'x') {
        if (cutSelected()) {
          e.preventDefault();
        }
        return;
      }
      if (meta && lower === 'v') {
        const rect = boardRef.current?.getBoundingClientRect();
        let viewportBounds: ViewportBounds | undefined;
        if (rect && rect.width > 0 && rect.height > 0) {
          const topLeft = screenToFlowPosition({ x: rect.left, y: rect.top });
          const bottomRight = screenToFlowPosition({ x: rect.right, y: rect.bottom });
          viewportBounds = {
            minX: topLeft.x,
            minY: topLeft.y,
            maxX: bottomRight.x,
            maxY: bottomRight.y,
          };
        }
        if (pasteClipboard(viewportBounds)) {
          e.preventDefault();
        }
        return;
      }
      if (meta && lower === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected();
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      // Smooth arrow key micro-nudging
      const step = e.shiftKey ? 2 : 8;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        nudgeSelected(0, -step);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        nudgeSelected(0, step);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nudgeSelected(-step, 0);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nudgeSelected(step, 0);
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (lower === 'v') setToolMode({ type: 'select' });
      else if (lower === 'h') setToolMode({ type: 'pan' });
      else if (lower === 't') {
        setToolMode({
          type: 'place',
          kind: 'textNote',
          preset: {
            variant: 'note-paragraph',
            label: 'Paragraph Text',
            noteVariant: 'paragraph',
            accent: 'slate',
            noteHtml: '<p></p>',
          },
        });
      }
      else if (lower === 'p') setToolMode({ type: 'draw' });
      else if (lower === 'e') setToolMode({ type: 'erase' });
      else {
        const match = COMPONENT_CATALOG.find((item) => item.shortcut.toLowerCase() === lower);
        if (match) {
          setToolMode({ type: 'place', kind: match.kind });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    boardRef,
    copySelected,
    cutSelected,
    deleteSelected,
    duplicateSelected,
    isCodeModalOpen,
    isHistoryOpen,
    isShortcutsOpen,
    nudgeSelected,
    pasteClipboard,
    redo,
    screenToFlowPosition,
    setEditingEdgeId,
    setHistoryOpen,
    setShortcutsOpen,
    setToolMode,
    undo,
  ]);

  const handlePaneClick = useCallback(
    (e: React.MouseEvent) => {
      if (toolMode.type === 'place') {
        const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
        // One-shot placement by default; Shift+Click keeps tool active to stamp multiple
        placeComponentAt(toolMode.kind, pos, e.shiftKey, toolMode.preset);
        return;
      }
      setSelection(null, null);
    },
    [placeComponentAt, screenToFlowPosition, setSelection, toolMode]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    if (e.dataTransfer.types.includes('application/archcraft-kind')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      const kind = e.dataTransfer.getData('application/archcraft-kind') as ComponentKind;
      if (!kind) return;
      e.preventDefault();
      let preset: PlacementPreset | undefined;
      const presetRaw = e.dataTransfer.getData('application/archcraft-preset');
      if (presetRaw) {
        try {
          preset = JSON.parse(presetRaw) as PlacementPreset;
        } catch {
          preset = undefined;
        }
      }
      const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      placeComponentAt(kind, pos, false, preset);
    },
    [placeComponentAt, screenToFlowPosition]
  );

  const placingLabel =
    toolMode.type === 'place'
      ? toolMode.preset?.label ??
        COMPONENT_CATALOG.find((c) => c.kind === toolMode.kind)?.label ??
        'Component'
      : null;

  const isSelectMode = toolMode.type === 'select';
  const isPanMode = toolMode.type === 'pan';
  const isTextMode =
    toolMode.type === 'place' &&
    toolMode.kind === 'textNote' &&
    toolMode.preset?.variant === 'note-paragraph';
  const isDrawMode = toolMode.type === 'draw';
  const isEraseMode = toolMode.type === 'erase';
  const isDrawOrErase = isDrawMode || isEraseMode;

  return (
    <div
      ref={boardRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`relative h-full flex-1 overflow-hidden ${
        toolMode.type === 'place' ? 'cursor-crosshair' : ''
      }`}
    >
      {/* Centered Floating Canvas Toolbar + Secondary Context Pills */}
      <div className="export-ignore pointer-events-none absolute left-1/2 top-3 z-30 flex -translate-x-1/2 flex-col items-center gap-2">
        <div className="pointer-events-auto flex h-10 items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/95 px-2 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
          <button
            type="button"
            onClick={() => setToolMode({ type: 'select' })}
            title="Select & Move (V)"
            className={`flex h-7 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition ${
              isSelectMode
                ? 'bg-indigo-50 text-indigo-600 shadow-2xs dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <MousePointer2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Select</span>
          </button>

          <button
            type="button"
            onClick={() => setToolMode({ type: 'pan' })}
            title="Pan Canvas (H)"
            className={`flex h-7 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition ${
              isPanMode
                ? 'bg-indigo-50 text-indigo-600 shadow-2xs dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Pan</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setToolMode(
                isTextMode
                  ? { type: 'select' }
                  : {
                      type: 'place',
                      kind: 'textNote',
                      preset: {
                        variant: 'note-paragraph',
                        label: 'Paragraph Text',
                        noteVariant: 'paragraph',
                        accent: 'slate',
                        noteHtml: '<p></p>',
                      },
                    }
              )
            }
            title="Add Text (T)"
            className={`flex h-7 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition ${
              isTextMode
                ? 'bg-indigo-50 text-indigo-600 shadow-2xs dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Text</span>
          </button>

          <button
            type="button"
            onClick={() => setToolMode({ type: 'draw' })}
            title="Pen / Draw Ink (P)"
            className={`flex h-7 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition ${
              isDrawMode
                ? 'bg-indigo-50 text-indigo-600 shadow-2xs dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Draw</span>
          </button>

          <button
            type="button"
            onClick={() => setToolMode({ type: 'erase' })}
            title="Erase Ink Strokes (E)"
            className={`flex h-7 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition ${
              isEraseMode
                ? 'bg-rose-50 text-rose-600 shadow-2xs dark:bg-rose-500/20 dark:text-rose-300'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Erase</span>
          </button>

          <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <button
            type="button"
            onClick={undo}
            disabled={past.length === 0}
            title="Undo (Cmd/Ctrl+Z)"
            className="flex h-7 w-7 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={redo}
            disabled={future.length === 0}
            title="Redo (Cmd/Ctrl+Shift+Z)"
            className="flex h-7 w-7 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <button
            type="button"
            onClick={toggleSnap}
            title={snapToGrid ? 'Snap to Grid: On' : 'Snap to Grid: Off'}
            className={`flex h-7 w-7 items-center justify-center rounded-xl transition ${
              snapToGrid
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Floating Mode Banner during 1-click placement */}
        {placingLabel && (
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-indigo-300 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-lg backdrop-blur-xs dark:border-indigo-500/40 dark:bg-slate-900/95 dark:text-slate-200">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            Click anywhere on canvas to place <strong>{placingLabel}</strong>
            <span className="text-slate-400">·</span>
            <button
              type="button"
              onClick={() => setToolMode({ type: 'select' })}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Cancel (Esc)
            </button>
          </div>
        )}

        {/* Floating Ink Controls */}
        {isDrawOrErase && (
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-slate-200 bg-white/95 px-3.5 py-1.5 text-xs shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95">
            {toolMode.type === 'draw' ? (
              <>
                <div className="flex items-center gap-1.5">
                  {INK_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setInkColor(c)}
                      className={`h-4 w-4 rounded-full border transition ${
                        inkColor === c
                          ? 'scale-115 ring-2 ring-indigo-500 ring-offset-1'
                          : 'border-black/15'
                      }`}
                      style={{ backgroundColor: c }}
                      title="Ink color"
                    />
                  ))}
                </div>
                <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
                <div className="flex items-center gap-1">
                  {[
                    { label: 'S', size: 3 },
                    { label: 'M', size: 5 },
                    { label: 'L', size: 8 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setInkSize(opt.size)}
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition ${
                        inkSize === opt.size
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <span className="font-medium text-rose-600 dark:text-rose-400">
                Click or drag over ink strokes to erase
              </span>
            )}
            {strokes.length > 0 && (
              <>
                <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
                <button
                  type="button"
                  onClick={clearStrokes}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  title="Clear all ink strokes"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              </>
            )}
            <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={() => setToolMode({ type: 'select' })}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Done (Esc)
            </button>
          </div>
        )}
      </div>

      <EdgePortalContext.Provider value={edgePortalEl}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onReconnect={onReconnect}
          edgesReconnectable={!isDrawOrErase}
          reconnectRadius={24}
          connectionRadius={36}
          connectionLineType={ConnectionLineType.SmoothStep}
          connectionLineStyle={{ stroke: '#6366f1', strokeWidth: 2 }}
          onNodeDragStart={() => commitHistory()}
          onNodeClick={(e, node) => {
            if (
              toolMode.type === 'place' &&
              (node.data?.kind === 'group' || node.data?.kind === 'seqBlock')
            ) {
              const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
              placeComponentAt(toolMode.kind, pos, e.shiftKey, toolMode.preset);
              return;
            }
            setSelection(node.id, null);
          }}
          onEdgeClick={(_, edge) => setSelection(null, edge.id)}
          onEdgeDoubleClick={(_, edge) => {
            setSelection(null, edge.id);
            setEditingEdgeId(edge.id);
          }}
          onPaneClick={handlePaneClick}
          connectionMode={ConnectionMode.Loose}
          snapToGrid={snapToGrid}
          snapGrid={[16, 16]}
          panOnDrag={isPanMode ? true : [1, 2]}
          selectionOnDrag={!isPanMode && !isDrawOrErase && toolMode.type !== 'place'}
          nodesDraggable={!isDrawOrErase && !isPanMode}
          nodesConnectable={!isDrawOrErase}
          panOnScroll
          zoomOnScroll
          fitView
          fitViewOptions={{ padding: 0.22 }}
          defaultEdgeOptions={{
            type: 'systemEdge',
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 16,
              height: 16,
              color: '#6366f1',
            },
          }}
          className={theme === 'dark' ? 'dark' : ''}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.25}
            color={theme === 'dark' ? '#334155' : '#cbd5e1'}
          />
          <Controls
            showInteractive={false}
            className="!rounded-xl !border !border-slate-200 !bg-white/95 !shadow-md dark:!border-slate-700 dark:!bg-slate-900/95"
          />
          <MiniMap
            pannable
            zoomable
            className="!rounded-xl !border !border-slate-200 !bg-white/90 !shadow-md dark:!border-slate-700 dark:!bg-slate-900/90"
            nodeColor={(n) => {
              if (n.data?.kind === 'database' || n.data?.kind === 'flowStart') return '#10b981';
              if (n.data?.kind === 'cache' || n.data?.kind === 'flowDecision') return '#f59e0b';
              if (n.data?.kind === 'queue') return '#9333ea';
              if (n.data?.kind === 'gateway') return '#06b6d4';
              if (n.data?.kind === 'cloud') return '#0ea5e9';
              if (n.data?.kind === 'textNote') return '#fbbf24';
              if (n.data?.kind === 'seqLifeline') return '#4f46e5';
              return '#6366f1';
            }}
          />
          <InkOverlay />
        </ReactFlow>
      </EdgePortalContext.Provider>

      {/* Screen-space host for selected edge controls so they always float cleanly above nodes */}
      <div
        ref={setEdgePortalEl}
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      />
    </div>
  );
}
