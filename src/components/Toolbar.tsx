interface Props {
  hasParts: boolean;
  onClear: () => void;
  onDownloadSvg: () => void;
  onDownloadPng: () => void;
}

const btn =
  'rounded-md border border-slate-600/70 bg-slate-800/70 px-3 py-1.5 text-sm font-medium text-slate-100 hover:bg-slate-700 active:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-40';

export default function Toolbar({ hasParts, onClear, onDownloadSvg, onDownloadPng }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} disabled={!hasParts} onClick={onDownloadSvg}>
        Download SVG
      </button>
      <button type="button" className={btn} disabled={!hasParts} onClick={onDownloadPng}>
        Download PNG
      </button>
      <button
        type="button"
        className={[btn, 'border-rose-500/50 text-rose-300 hover:bg-rose-500/20'].join(' ')}
        disabled={!hasParts}
        onClick={onClear}
      >
        Clear all
      </button>
    </div>
  );
}
