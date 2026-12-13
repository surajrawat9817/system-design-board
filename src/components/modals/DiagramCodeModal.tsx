import { Code2, X } from 'lucide-react';
import { useState } from 'react';
import { useBoardStore } from '../../store/useBoardStore';
import { parseDiagramAsCode } from '../../utils/diagramAsCode';

const SAMPLE_CODE = `[client] Web App -> [gateway] API Gateway : HTTPS
[gateway] API Gateway -> [service] Order Service : gRPC
[service] Order Service -> [cache] Redis Cache : Check Stock
[service] Order Service -> [db] Orders PostgreSQL : Persist Order
[service] Order Service --> [queue] Kafka Events : OrderCreated
[queue] Kafka Events --> [service] Notification Worker : Send Email`;

export function DiagramCodeModal() {
  const isCodeModalOpen = useBoardStore((s) => s.isCodeModalOpen);
  const setCodeModalOpen = useBoardStore((s) => s.setCodeModalOpen);
  const mergeDiagramElements = useBoardStore((s) => s.mergeDiagramElements);

  const [code, setCode] = useState(SAMPLE_CODE);
  const [replaceBoard, setReplaceBoard] = useState(false);

  if (!isCodeModalOpen) return null;

  const handleGenerate = () => {
    const { nodes, edges } = parseDiagramAsCode(code);
    if (nodes.length === 0) return;

    if (replaceBoard) {
      useBoardStore.getState().loadSnapshot({
        version: '1.0.0',
        title: useBoardStore.getState().title,
        nodes,
        edges,
        strokes: [],
        designDocHtml: useBoardStore.getState().designDocHtml,
      });
    } else {
      mergeDiagramElements(nodes, edges);
    }
    setCodeModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Diagram-as-Code Builder
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setCodeModalOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Use <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">-&gt;</code> for sync,{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">--&gt;</code> for async, and{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">..&gt;</code> for replication.
            Optional type tags: <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">[db]</code>,{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">[cache]</code>,{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">[queue]</code>,{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">[gateway]</code>,{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">[aws]</code>,{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">[gcp]</code>,{' '}
            <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">[azure]</code>.
          </p>

          <textarea
            rows={8}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={replaceBoard}
              onChange={(e) => setReplaceBoard(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Replace existing nodes &amp; edges on the board
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setCodeModalOpen(false)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Generate Diagram
          </button>
        </div>
      </div>
    </div>
  );
}
