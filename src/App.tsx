import { ReactFlowProvider } from '@xyflow/react';
import { toPng } from 'html-to-image';
import { useCallback, useRef } from 'react';
import { ArchitectureBoard } from './components/canvas/ArchitectureBoard';
import { ComponentDock } from './components/layout/ComponentDock';
import { TopToolbar } from './components/layout/TopToolbar';
import { DiagramCodeModal } from './components/modals/DiagramCodeModal';
import { ShortcutsModal } from './components/modals/ShortcutsModal';
import { DesignDocDrawer } from './components/panels/DesignDocDrawer';
import { useBoardStore } from './store/useBoardStore';

export function App() {
  const theme = useBoardStore((s) => s.theme);
  const title = useBoardStore((s) => s.title);
  const boardRef = useRef<HTMLDivElement | null>(null);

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
            !node.classList.contains('react-flow__minimap')
          );
        },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${(title || 'archcraft-diagram').toLowerCase().replace(/\s+/g, '-')}.png`;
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
        <ShortcutsModal />
      </div>
    </div>
  );
}

export default App;
