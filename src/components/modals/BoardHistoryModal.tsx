import { Copy, FileText, History, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useBoardStore } from '../../store/useBoardStore';

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function stripHtmlPreview(html: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function BoardHistoryModal() {
  const isHistoryOpen = useBoardStore((s) => s.isHistoryOpen);
  const setHistoryOpen = useBoardStore((s) => s.setHistoryOpen);
  const savedBoards = useBoardStore((s) => s.savedBoards);
  const activeBoardId = useBoardStore((s) => s.activeBoardId);
  const createNewBoard = useBoardStore((s) => s.createNewBoard);
  const openSavedBoard = useBoardStore((s) => s.openSavedBoard);
  const duplicateSavedBoard = useBoardStore((s) => s.duplicateSavedBoard);
  const deleteSavedBoard = useBoardStore((s) => s.deleteSavedBoard);

  const [query, setQuery] = useState('');

  if (!isHistoryOpen) return null;

  const q = query.trim().toLowerCase();
  const filtered = savedBoards.filter((entry) => {
    if (!q) return true;
    const notesText = stripHtmlPreview(entry.snapshot.designDocHtml).toLowerCase();
    return entry.title.toLowerCase().includes(q) || notesText.includes(q);
  });

  return (
    <div
      onClick={() => setHistoryOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[82vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Saved Boards &amp; Notepad History
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Revisit, review, and continue editing your previous diagrams and notes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={createNewBoard}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              New Board
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              aria-label="Close history"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="border-b border-slate-200 px-5 py-2.5 dark:border-slate-800">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved boards or notes..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No saved boards match your search.
            </p>
          ) : (
            filtered.map((entry) => {
              const isActive = entry.id === activeBoardId;
              const notesPreview = stripHtmlPreview(entry.snapshot.designDocHtml);
              const nodeCount = entry.snapshot.nodes.length;
              const edgeCount = entry.snapshot.edges.length;

              return (
                <div
                  key={entry.id}
                  onClick={() => openSavedBoard(entry.id)}
                  className={`group flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition ${
                    isActive
                      ? 'border-indigo-400 bg-indigo-50/50 dark:border-indigo-500/60 dark:bg-indigo-500/10'
                      : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.title || 'Untitled System Design'}
                      </span>
                      {isActive && (
                        <span className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Active
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Updated {formatRelativeTime(entry.updatedAt)}</span>
                      <span>·</span>
                      <span>
                        {nodeCount} {nodeCount === 1 ? 'box' : 'boxes'}
                      </span>
                      <span>·</span>
                      <span>
                        {edgeCount} {edgeCount === 1 ? 'link' : 'links'}
                      </span>
                    </div>

                    {notesPreview && (
                      <div className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                        <FileText className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
                        <p className="line-clamp-2">{notesPreview}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateSavedBoard(entry.id);
                      }}
                      title="Duplicate board"
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-indigo-300"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSavedBoard(entry.id);
                      }}
                      title="Delete board from history"
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
