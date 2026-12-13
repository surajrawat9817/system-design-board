import {
  Check,
  Code2,
  Download,
  FileJson,
  HelpCircle,
  History,
  ImageDown,
  Loader2,
  Moon,
  Plus,
  Share2,
  Sun,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useBoardStore } from '../../store/useBoardStore';
import type { BoardSnapshot } from '../../types/board';
import { copyTextToClipboard, createShareLink } from '../../utils/shareLink';
import { BrandLogo } from '../icons/BrandLogo';

interface TopToolbarProps {
  onExportPng: () => void;
}

export function TopToolbar({ onExportPng }: TopToolbarProps) {
  const title = useBoardStore((s) => s.title);
  const setTitle = useBoardStore((s) => s.setTitle);
  const theme = useBoardStore((s) => s.theme);
  const toggleTheme = useBoardStore((s) => s.toggleTheme);
  const setCodeModalOpen = useBoardStore((s) => s.setCodeModalOpen);
  const setShortcutsOpen = useBoardStore((s) => s.setShortcutsOpen);
  const setHistoryOpen = useBoardStore((s) => s.setHistoryOpen);
  const createNewBoard = useBoardStore((s) => s.createNewBoard);
  const savedBoardsCount = useBoardStore((s) => s.savedBoards.length);
  const loadSnapshot = useBoardStore((s) => s.loadSnapshot);
  const exportSnapshot = useBoardStore((s) => s.exportSnapshot);

  const [exportOpen, setExportOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareCopied, setShareCopied] = useState<'short' | 'hash' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menusRef = useRef<HTMLDivElement>(null);
  const shareTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const handleShareLink = async () => {
    setExportOpen(false);
    if (sharing) return;
    setSharing(true);
    try {
      const { url, mode } = await createShareLink(exportSnapshot());
      const copied = await copyTextToClipboard(url);
      if (copied) {
        setShareCopied(mode);
        if (shareTimerRef.current !== null) {
          window.clearTimeout(shareTimerRef.current);
        }
        shareTimerRef.current = window.setTimeout(() => setShareCopied(null), 2400);
      } else {
        window.prompt('Copy this shareable board link:', url);
      }
    } catch {
      // Ignore transient share serialization error
    } finally {
      setSharing(false);
    }
  };

  useEffect(() => {
    if (!exportOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menusRef.current && !menusRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [exportOpen]);

  const handleExportJson = () => {
    const snap = exportSnapshot();
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'cloudslate-board').toLowerCase().replace(/\s+/g, '-')}.json`;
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

  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
      {/* Left: Brand, Editable Board Title & Saved Boards History */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-2.5">
          <BrandLogo className="h-8 w-8 shrink-0 drop-shadow-xs" />
          <div className="hidden items-baseline gap-1 sm:flex">
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              CloudSlate
            </span>
          </div>
        </div>

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Board title"
          className="w-40 truncate rounded-lg border border-transparent bg-transparent px-2.5 py-1 text-sm font-medium text-slate-800 transition hover:bg-slate-100/80 focus:border-indigo-500 focus:bg-white focus:outline-none md:w-56 dark:text-slate-100 dark:hover:bg-slate-800/80 dark:focus:bg-slate-800"
        />

        <button
          type="button"
          onClick={createNewBoard}
          title="Save current & start a new blank board"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New Board</span>
        </button>

        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          title="Saved Boards & Notepad History"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <History className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          <span className="hidden sm:inline">History</span>
          <span className="rounded-full bg-slate-100 px-1.5 py-0.2 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {savedBoardsCount}
          </span>
        </button>
      </div>

      {/* Right: Code, Share, Import/Export, and View Actions */}
      <div ref={menusRef} className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setExportOpen(false);
            setCodeModalOpen(true);
          }}
          title="Generate diagram from text syntax"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          <span className="hidden sm:inline">Code</span>
        </button>

        {/* Distinct Share, Import & Export Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={sharing}
            onClick={() => {
              void handleShareLink();
            }}
            title="Copy shareable board link"
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition disabled:opacity-60 ${
              shareCopied
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {sharing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600 dark:text-indigo-400" />
            ) : shareCopied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Share2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            )}
            <span className="hidden sm:inline">
              {sharing
                ? 'Sharing...'
                : shareCopied === 'short'
                  ? 'Short Link Copied!'
                  : shareCopied === 'hash'
                    ? 'Link Copied!'
                    : 'Share'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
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
              onClick={() => setExportOpen((o) => !o)}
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
