import { ReactFlowProvider } from '@xyflow/react';
import { toPng } from 'html-to-image';
import { Link2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArchitectureBoard } from './components/canvas/ArchitectureBoard';
import { ComponentDock } from './components/layout/ComponentDock';
import { TopToolbar } from './components/layout/TopToolbar';
import { DiagramCodeModal } from './components/modals/DiagramCodeModal';
import { BoardHistoryModal } from './components/modals/BoardHistoryModal';
import { ShortcutsModal } from './components/modals/ShortcutsModal';
import { DesignDocDrawer } from './components/panels/DesignDocDrawer';
import { useBoardStore } from './store/useBoardStore';
import { loadSharedBoardFromLocation } from './utils/shareLink';

export function App() {
  const theme = useBoardStore((s) => s.theme);
  const title = useBoardStore((s) => s.title);
  const openSharedBoard = useBoardStore((s) => s.openSharedBoard);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [sharedNotice, setSharedNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadFromLocation = async () => {
      const hasQueryId = new URLSearchParams(window.location.search).has('id');
      if (!hasQueryId && !window.location.hash) return;

      const snapshot = await loadSharedBoardFromLocation();
      if (!active || !snapshot) return;

      openSharedBoard(snapshot);
      const params = new URLSearchParams(window.location.search);
      params.delete('id');
      const qs = params.toString();
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${qs ? `?${qs}` : ''}`
      );
      setSharedNotice(snapshot.title || 'Shared System Design');
    };

    void loadFromLocation();
    const onLocationChange = () => {
      void loadFromLocation();
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      active = false;
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, [openSharedBoard]);

  useEffect(() => {
    if (!sharedNotice) return;
    const timer = window.setTimeout(() => setSharedNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [sharedNotice]);

  const handleExportPng = useCallback(async () => {
    const el = boardRef.current;
    if (!el) return;
    try {
      const dataUrl = await toPng(el, {
        backgroundColor: theme === 'dark' ? '#020617' : '#f8fafc',
        pixelRatio: 2,
        filter: (node) => {
          if (!(node instanceof HTMLElement)) return true;
          return (
            !node.classList.contains('react-flow__controls') &&
            !node.classList.contains('react-flow__minimap') &&
            !node.classList.contains('export-ignore')
          );
        },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${(title || 'cloudslate-diagram').toLowerCase().replace(/\s+/g, '-')}.png`;
      a.click();
    } catch {
      // Ignore transient export failure
    }
  }, [theme, title]);

  return (
    <div className={theme === 'dark' ? 'dark h-screen w-screen' : 'h-screen w-screen'}>
      <div className="flex h-full w-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <TopToolbar onExportPng={handleExportPng} />

        <main className="flex min-h-0 flex-1 overflow-hidden">
          <ComponentDock />

          <ReactFlowProvider>
            <ArchitectureBoard boardRef={boardRef} />
          </ReactFlowProvider>

          <DesignDocDrawer />
        </main>

        <DiagramCodeModal />
        <BoardHistoryModal />
        <ShortcutsModal />

        {sharedNotice && (
          <div className="pointer-events-auto fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-indigo-200 bg-white/95 px-3.5 py-1.5 text-xs text-slate-700 shadow-lg backdrop-blur-xs dark:border-indigo-500/40 dark:bg-slate-900/95 dark:text-slate-200">
            <Link2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>
              Opened shared board <strong>{sharedNotice}</strong> · Saved to your History
            </span>
            <button
              type="button"
              onClick={() => setSharedNotice(null)}
              className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
