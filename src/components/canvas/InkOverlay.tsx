import { useReactFlow, useViewport } from '@xyflow/react';
import { getStroke } from 'perfect-freehand';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useBoardStore } from '../../store/useBoardStore';

function getSvgPathFromStroke(stroke: number[][]): string {
  if (!stroke.length) return '';
  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...stroke[0], 'Q'] as (string | number)[]
  );
  d.push('Z');
  return d.join(' ');
}

export function InkOverlay() {
  const { screenToFlowPosition } = useReactFlow();
  const { x, y, zoom } = useViewport();

  const strokes = useBoardStore((s) => s.strokes);
  const toolMode = useBoardStore((s) => s.toolMode);
  const inkColor = useBoardStore((s) => s.inkColor);
  const inkSize = useBoardStore((s) => s.inkSize);
  const addStroke = useBoardStore((s) => s.addStroke);
  const removeStroke = useBoardStore((s) => s.removeStroke);

  const [activePoints, setActivePoints] = useState<[number, number, number][] | null>(null);
  const isDrawingRef = useRef(false);
  const isErasingRef = useRef(false);

  const isDrawMode = toolMode.type === 'draw';
  const isEraseMode = toolMode.type === 'erase';
  const isInteractive = isDrawMode || isEraseMode;

  const renderedStrokes = useMemo(() => {
    return strokes.map((s) => {
      const outline = getStroke(s.points, {
        size: s.size,
        thinning: 0.45,
        smoothing: 0.55,
        streamline: 0.5,
      });
      return {
        id: s.id,
        color: s.color,
        d: getSvgPathFromStroke(outline),
      };
    });
  }, [strokes]);

  const activePath = useMemo(() => {
    if (!activePoints || activePoints.length === 0) return '';
    const outline = getStroke(activePoints, {
      size: inkSize,
      thinning: 0.45,
      smoothing: 0.55,
      streamline: 0.5,
    });
    return getSvgPathFromStroke(outline);
  }, [activePoints, inkSize]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (isEraseMode) {
        isErasingRef.current = true;
        return;
      }
      if (!isDrawMode || e.button !== 0) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      isDrawingRef.current = true;
      const pt = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      setActivePoints([[pt.x, pt.y, e.pressure || 0.5]]);
    },
    [isDrawMode, isEraseMode, screenToFlowPosition]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!isDrawingRef.current || !isDrawMode) return;
      const pt = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      setActivePoints((prev) => (prev ? [...prev, [pt.x, pt.y, e.pressure || 0.5]] : prev));
    },
    [isDrawMode, screenToFlowPosition]
  );

  const finishStroke = useCallback(() => {
    isErasingRef.current = false;
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    setActivePoints((prev) => {
      if (prev && prev.length > 1) {
        addStroke({
          id: `ink-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          points: prev,
          color: inkColor,
          size: inkSize,
        });
      }
      return null;
    });
  }, [addStroke, inkColor, inkSize]);

  return (
    <svg
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      className={`absolute inset-0 z-20 h-full w-full overflow-visible ${
        isInteractive ? 'pointer-events-auto' : 'pointer-events-none'
      } ${isDrawMode ? 'cursor-crosshair' : isEraseMode ? 'cursor-cell' : ''}`}
    >
      <g transform={`translate(${x}, ${y}) scale(${zoom})`}>
        {renderedStrokes.map((st) => (
          <path
            key={st.id}
            d={st.d}
            fill={st.color}
            className={isEraseMode ? 'pointer-events-auto cursor-pointer hover:opacity-45' : ''}
            onPointerEnter={() => {
              if (isEraseMode && isErasingRef.current) {
                removeStroke(st.id);
              }
            }}
            onClick={() => {
              if (isEraseMode) {
                removeStroke(st.id);
              }
            }}
          />
        ))}
        {activePath && <path d={activePath} fill={inkColor} />}
      </g>
    </svg>
  );
}
