import { useCallback, useRef, useState } from 'react';
import type { PartInstance } from '../types';
import { SILHOUETTE_SRC } from '../constants';

interface Props {
  parts: PartInstance[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMove: (id: string, x: number, y: number) => void;
}

interface DragState {
  id: string;
  /** Pointer offset from the part center, in % of the stage. */
  offsetX: number;
  offsetY: number;
}

export default function SilhouetteStage({ parts, selectedId, onSelect, onMove }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  dragRef.current = drag;

  const toStagePct = useCallback((clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }, []);

  const startDrag = useCallback(
    (e: React.PointerEvent, id: string) => {
      const el = stageRef.current;
      const part = parts.find((p) => p.id === id);
      if (!el || !part) return;
      e.preventDefault();
      e.stopPropagation();
      const pt = toStagePct(e.clientX, e.clientY);
      const state: DragState = { id, offsetX: pt.x - part.x, offsetY: pt.y - part.y };
      setDrag(state);
      onSelect(id);
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Pointer not active (e.g. synthetic events) — the element's own
        // pointer handlers still drive the drag.
      }
    },
    [parts, toStagePct, onSelect],
  );

  const moveDrag = useCallback(
    (e: React.PointerEvent, id: string) => {
      const st = dragRef.current;
      if (!st || st.id !== id) return;
      const pt = toStagePct(e.clientX, e.clientY);
      onMove(id, pt.x - st.offsetX, pt.y - st.offsetY);
    },
    [toStagePct, onMove],
  );

  const endDrag = useCallback((e: React.PointerEvent) => {
    setDrag(null);
    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full aspect-[195/600] overflow-hidden rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-xl touch-none select-none"
      onPointerDown={() => onSelect(null)}
    >
      <img
        src={SILHOUETTE_SRC}
        alt="Man silhouette"
        className="pointer-events-none absolute inset-0 z-0"
        draggable={false}
      />

      {parts.map((p) => (
        <div
          key={p.id}
          className={[
            'absolute aspect-square touch-none select-none',
            drag?.id === p.id ? 'cursor-grabbing' : 'cursor-grab',
            p.id === selectedId
              ? 'outline outline-2 outline-dashed outline-amber-400/90 outline-offset-1'
              : '',
          ].join(' ')}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}%`,
            transform: 'translate(-50%, -50%)',
            zIndex: p.zIndex,
          }}
          onPointerDown={(e) => startDrag(e, p.id)}
          onPointerMove={(e) => moveDrag(e, p.id)}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {p.color ? (
            // Tinted: color the box using the SVG as a CSS alpha mask, so any
            // artwork (single- or multi-color) becomes the chosen color.
            <div
              className="h-full w-full"
              role="img"
              aria-label={p.fileName}
              style={{
                backgroundColor: p.color,
                WebkitMaskImage: `url(${p.dataUrl})`,
                maskImage: `url(${p.dataUrl})`,
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
              }}
            />
          ) : (
            <img
              src={p.dataUrl}
              alt={p.fileName}
              className="h-full w-full object-contain drop-shadow"
              draggable={false}
            />
          )}
        </div>
      ))}

      {parts.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 px-3 text-center text-xs text-slate-500">
          Pick a category on the right and load an SVG to start building.
        </div>
      )}
    </div>
  );
}
