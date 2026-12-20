import type { PartInstance } from '../types';
import { CATEGORY_MAP } from '../constants';

interface Props {
  part: PartInstance | null;
  onSize: (id: string, size: number) => void;
  /** Tints the part (hex), or passes null to restore the SVG's own colors. */
  onColor: (id: string, color: string | null) => void;
  onReset: (id: string) => void;
  onFront: (id: string) => void;
  onRemove: (id: string) => void;
}

const btn =
  'rounded-md border border-slate-600/70 bg-slate-800/70 px-3 py-1.5 text-sm font-medium text-slate-100 hover:bg-slate-700 active:bg-slate-600';

export default function ControlPanel({ part, onSize, onColor, onReset, onFront, onRemove }: Props) {
  if (!part) {
    return (
      <div className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 text-sm text-slate-400">
        Drag pieces on the figure to move them. Tap a piece (or its “Select / edit” button) to
        resize or remove it.
      </div>
    );
  }

  const cat = CATEGORY_MAP[part.category];

  return (
    <div className="flex w-full flex-col gap-3 rounded-lg border border-slate-700/70 bg-slate-900/60 px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-amber-400">{cat.label}</span>
        <span className="max-w-[55%] truncate text-xs text-slate-400" title={part.fileName}>
          {part.fileName}
        </span>
      </div>

      <label className="flex items-center gap-3">
        <span className="w-10 shrink-0 text-sm text-slate-300">Size</span>
        <input
          type="range"
          min={2}
          max={100}
          value={part.size}
          onChange={(e) => onSize(part.id, Number(e.target.value))}
        />
        <span className="w-10 shrink-0 text-right text-sm tabular-nums text-slate-200">
          {part.size}%
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <span className="w-10 shrink-0 text-sm text-slate-300">Color</span>
        <label
          className="relative h-8 w-12 shrink-0 cursor-pointer overflow-hidden rounded-md border border-slate-600/70"
          style={{ backgroundColor: part.color ?? 'transparent' }}
          title="Pick a tint color for this piece"
        >
          {!part.color && (
            <span className="absolute inset-0 flex items-center justify-center text-xs text-slate-500">
              none
            </span>
          )}
          <input
            type="color"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            value={part.color ?? '#ef4444'}
            onChange={(e) => onColor(part.id, e.target.value)}
          />
        </label>
        {part.color ? (
          <>
            <span className="text-xs tabular-nums text-slate-400">{part.color}</span>
            <button type="button" className={btn} onClick={() => onColor(part.id, null)}>
              Original colors
            </button>
          </>
        ) : (
          <span className="text-xs text-slate-500">Tint the piece, or keep its own colors</span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => onReset(part.id)}>
          Reset position
        </button>
        <button type="button" className={btn} onClick={() => onFront(part.id)}>
          Bring to front
        </button>
        <button
          type="button"
          className={[btn, 'border-rose-500/50 text-rose-300 hover:bg-rose-500/20'].join(' ')}
          onClick={() => onRemove(part.id)}
        >
          Remove
        </button>
      </div>
    </div>
  );
}
