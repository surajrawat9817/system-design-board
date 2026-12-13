import {
  Code2,
  Download,
  Eraser,
  FileJson,
  FileText,
  Grid,
  Hand,
  HelpCircle,
  ImageDown,
  LayoutTemplate,
  Moon,
  MousePointer2,
  PenTool,
  Redo2,
  Sun,
  Type,
  Undo2,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BOARD_TEMPLATES } from '../../data/catalog';
import { useBoardStore } from '../../store/useBoardStore';
import type { BoardSnapshot, EdgeFlowType } from '../../types/board';
import { BrandLogo } from '../icons/BrandLogo';

interface TopToolbarProps {
  onExportPng: () => void;
}

export function TopToolbar({ onExportPng }: TopToolbarProps) {
  const title = useBoardStore((s) => s.title);
  const setTitle = useBoardStore((s) => s.setTitle);
  const theme = useBoardStore((s) => s.theme);
  const toggleTheme = useBoardStore((s) => s.toggleTheme);
  const snapToGrid = useBoardStore((s) => s.snapToGrid);
  const toggleSnap = useBoardStore((s) => s.toggleSnap);
  const toolMode = useBoardStore((s) => s.toolMode);
  const setToolMode = useBoardStore((s) => s.setToolMode);
  const edgeFlowDefault = useBoardStore((s) => s.edgeFlowDefault);
  const setEdgeFlowDefault = useBoardStore((s) => s.setEdgeFlowDefault);
  const past = useBoardStore((s) => s.past);
  const future = useBoardStore((s) => s.future);
  const undo = useBoardStore((s) => s.undo);
  const redo = useBoardStore((s) => s.redo);
  const isDocOpen = useBoardStore((s) => s.isDocOpen);
  const setDocOpen = useBoardStore((s) => s.setDocOpen);
  const setCodeModalOpen = useBoardStore((s) => s.setCodeModalOpen);
  const setShortcutsOpen = useBoardStore((s) => s.setShortcutsOpen);
  const loadSnapshot = useBoardStore((s) => s.loadSnapshot);
  const exportSnapshot = useBoardStore((s) => s.exportSnapshot);

  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!templatesOpen && !exportOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menusRef.current && !menusRef.current.contains(e.target as Node)) {
        setTemplatesOpen(false);
        setExportOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [templatesOpen, exportOpen]);

  const handleExportJson = () => {
    const snap = exportSnapshot();
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'archcraft-board').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BoardSnapshot;
        if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
          loadSnapshot(parsed);
        }
      } catch {
        // Ignore malformed JSON
      }
    };
    reader.readAsText(file);
    e.target.value = '';
    setExportOpen(false);
  };

  const isSelect = toolMode.type === 'select';
  const isPan = toolMode.type === 'pan';
  const isTextTool =
    toolMode.type === 'place' &&
    toolMode.kind === 'textNote' &&
    toolMode.preset?.variant === 'note-paragraph';
  const isDraw = toolMode.type === 'draw';
  const isErase = toolMode.type === 'erase';

  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
      {/* Left: Brand & Editable Board Title */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-2.5">
          <BrandLogo className="h-8 w-8 shrink-0 drop-shadow-xs" />
          <div className="hidden items-baseline gap-1 sm:flex">
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              ArchCraft
            </span>
          </div>
        </div>

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Board title"
          className="w-40 truncate rounded-lg border border-transparent bg-transparent px-2.5 py-1 text-sm font-medium text-slate-800 transition hover:bg-slate-100/80 focus:border-indigo-500 focus:bg-white focus:outline-none md:w-52 dark:text-slate-100 dark:hover:bg-slate-800/80 dark:focus:bg-slate-800"
        />
      </div>

      {/* Center: Clean Unified Canvas Toolbar Pill */}
      <div className="flex h-9 shrink-0 items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-100/75 px-1.5 dark:border-slate-800 dark:bg-slate-950/70">
        <button
          type="button"
          onClick={() => setToolMode({ type: 'select' })}
          title="Select & Move (V)"
          className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
            isSelect
              ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <MousePointer2 className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Select</span>
        </button>

        <button
          type="button"
          onClick={() => setToolMode({ type: 'pan' })}
          title="Pan Canvas (H)"
          className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
            isPan
              ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Hand className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Pan</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setToolMode(
              isTextTool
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
          title="Add Direct Text / Paragraph (T)"
          className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
            isTextTool
              ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Type className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Text</span>
        </button>

        <button
          type="button"
          onClick={() => setToolMode({ type: 'draw' })}
          title="Smooth Whiteboard Ink (P)"
          className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
            isDraw
              ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <PenTool className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Draw</span>
        </button>

        <button
          type="button"
          onClick={() => setToolMode({ type: 'erase' })}
          title="Erase Ink Strokes (E)"
          className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
            isErase
              ? 'bg-white text-rose-600 shadow-xs dark:bg-slate-800 dark:text-rose-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Eraser className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Erase</span>
        </button>

        <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

        <button
          type="button"
          onClick={undo}
          disabled={past.length === 0}
          title="Undo (Cmd/Ctrl+Z)"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={future.length === 0}
          title="Redo (Cmd/Ctrl+Shift+Z)"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

        <select
          value={edgeFlowDefault}
          onChange={(e) => setEdgeFlowDefault(e.target.value as EdgeFlowType)}
          title="Default connector style when dragging between handles"
          className="h-7 rounded-lg bg-transparent px-2 text-xs font-medium text-slate-700 outline-none transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <option value="sync">Sync Line</option>
          <option value="async">Async Stream</option>
          <option value="replication">Replication</option>
          <option value="off">Plain (Off)</option>
        </select>

        <button
          type="button"
          onClick={toggleSnap}
          title={snapToGrid ? 'Snap to Grid: On' : 'Snap to Grid: Off'}
          className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
            snapToGrid
              ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-500 hover:bg-white dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <Grid className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Right: Grouped Builder, File (Import/Export), and View Actions */}
      <div ref={menusRef} className="flex shrink-0 items-center gap-2">
        {/* Builder Group */}
        <div className="flex h-9 items-center rounded-xl border border-slate-200/90 bg-white p-1 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setTemplatesOpen((o) => !o);
                setExportOpen(false);
              }}
              title="Starter Templates"
              className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
                templatesOpen
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <LayoutTemplate className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Templates</span>
            </button>
            {templatesOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                {BOARD_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      loadSnapshot(tpl.snapshot);
                      setTemplatesOpen(false);
                    }}
                    className="w-full rounded-lg px-3 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {tpl.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {tpl.description}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setTemplatesOpen(false);
              setExportOpen(false);
              setCodeModalOpen(true);
            }}
            title="Generate diagram from text syntax"
            className="flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden lg:inline">Code</span>
          </button>

          <button
            type="button"
            onClick={() => setDocOpen(!isDocOpen)}
            title="Design Walkthrough & Scale Math"
            className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
              isDocOpen
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Notes</span>
          </button>
        </div>

        {/* Distinct Import & Export Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setTemplatesOpen(false);
              setExportOpen(false);
              fileInputRef.current?.click();
            }}
            title="Import Board (.json)"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setExportOpen((o) => !o);
                setTemplatesOpen(false);
              }}
              title="Export PNG or JSON"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-medium text-white shadow-xs transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            {exportOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => {
                    onExportPng();
                    setExportOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ImageDown className="h-3.5 w-3.5" />
                  Export PNG Image
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FileJson className="h-3.5 w-3.5" />
                  Export Board (.json)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* View Utilities */}
        <div className="flex h-9 items-center gap-0.5 rounded-xl border border-slate-200/90 bg-white p-1 dark:border-slate-800 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle Dark / Light Theme"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            title="Keyboard Shortcuts (?)"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
