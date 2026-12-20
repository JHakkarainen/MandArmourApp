import { useRef } from 'react';
import type { PartInstance } from '../types';
import { CATEGORIES, type CategoryDef } from '../constants';

interface Props {
  parts: PartInstance[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onFile: (category: CategoryDef, file: File) => void;
}

export default function CategoryGrid({ parts, selectedId, onSelect, onFile }: Props) {
  const byCategory = new Map<string, PartInstance>();
  for (const p of parts) byCategory.set(p.category, p);

  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3">
      {CATEGORIES.map((cat) => (
        <Slot
          key={cat.id}
          cat={cat}
          part={byCategory.get(cat.id)}
          isSelected={byCategory.get(cat.id)?.id === selectedId}
          onSelect={onSelect}
          onFile={onFile}
        />
      ))}
    </div>
  );
}

interface SlotProps {
  cat: CategoryDef;
  part: PartInstance | undefined;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
  onFile: (category: CategoryDef, file: File) => void;
}

function Slot({ cat, part, isSelected, onSelect, onFile }: SlotProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={[
        'flex cursor-pointer flex-col gap-1.5 rounded-lg border p-2 transition-colors',
        isSelected
          ? 'border-amber-400/80 bg-amber-400/10'
          : 'border-slate-700/70 bg-slate-800/50 hover:border-slate-500',
      ].join(' ')}
      onClick={() => inputRef.current?.click()}
    >
      <span className="text-xs font-semibold tracking-wide text-slate-200">{cat.label}</span>

      <div className="flex h-14 items-center justify-center overflow-hidden rounded bg-slate-900/70">
        {part ? (
          <img src={part.dataUrl} alt={cat.label} className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="text-[11px] text-slate-500">Load SVG…</span>
        )}
      </div>

      {part && (
        <button
          type="button"
          className="rounded bg-slate-700/70 px-2 py-1 text-[11px] font-medium text-slate-100 hover:bg-slate-600"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(part.id);
          }}
        >
          {isSelected ? 'Selected' : 'Select / edit'}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".svg,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(cat, f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
