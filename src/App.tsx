import { useState } from 'react';
import SilhouetteStage from './components/SilhouetteStage';
import CategoryGrid from './components/CategoryGrid';
import ControlPanel from './components/ControlPanel';
import Toolbar from './components/Toolbar';
import { useParts } from './hooks/useParts';
import { isSvgFile, readFileAsDataUrl } from './lib/file';
import { downloadPng, downloadSvg } from './lib/exportComposite';
import type { CategoryDef } from './constants';

export default function App() {
  const {
    parts,
    addPart,
    removePart,
    movePart,
    setSize,
    setColor,
    resetPosition,
    bringToFront,
    clearAll,
  } = useParts();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedPart = parts.find((p) => p.id === selectedId) ?? null;

  const handleFile = async (cat: CategoryDef, file: File) => {
    if (!isSvgFile(file)) {
      setNotice(`“${file.name}” is not an SVG — please choose a .svg file.`);
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const part = addPart(cat.id, dataUrl, file.name);
      setSelectedId(part.id);
      setNotice(`Loaded ${cat.label} from “${file.name}”. Drag it to position.`);
    } catch {
      setNotice(`Could not read “${file.name}”.`);
    }
  };

  const handleClear = () => {
    if (parts.length === 0) return;
    if (window.confirm('Remove all pieces?')) {
      clearAll();
      setSelectedId(null);
    }
  };

  const handleDownloadSvg = async () => {
    try {
      await downloadSvg(parts);
      setNotice('SVG exported.');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'SVG export failed.');
    }
  };

  const handleDownloadPng = async () => {
    try {
      await downloadPng(parts);
      setNotice('PNG exported.');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'PNG export failed.');
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-5">
          <div>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">Man Armor Planner</h1>
            <p className="text-xs text-slate-400">Layer armor SVGs on the silhouette</p>
          </div>
          <Toolbar
            hasParts={parts.length > 0}
            onClear={handleClear}
            onDownloadSvg={handleDownloadSvg}
            onDownloadPng={handleDownloadPng}
          />
        </div>
      </header>

      {notice && (
        <div className="flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-sm text-amber-200">
          <span>{notice}</span>
          <button type="button" className="shrink-0" onClick={() => setNotice(null)} aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-3 py-4 sm:px-5 lg:flex-row lg:items-start lg:gap-6">
        {/* Stage + controls */}
        <section className="flex w-full flex-col items-center gap-3 lg:max-w-[560px] lg:flex-1">
          <div className="w-[min(94vw,30svh)]">
            <SilhouetteStage
              parts={parts}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onMove={movePart}
            />
          </div>
          <ControlPanel
            part={selectedPart}
            onSize={setSize}
            onColor={setColor}
            onReset={resetPosition}
            onFront={bringToFront}
            onRemove={(id) => {
              removePart(id);
              setSelectedId(null);
            }}
          />
        </section>

        {/* Categories */}
        <section className="w-full shrink-0 lg:w-[440px] xl:w-[480px]">
          <h2 className="mb-2 text-sm font-semibold text-slate-300">Armor categories</h2>
          <CategoryGrid
            parts={parts}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onFile={handleFile}
          />
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Tap a category to load (or replace) its SVG. “L”/“R” are the sides as you see them in
            the image. Your build is saved on this device automatically.
          </p>
        </section>
      </main>
    </div>
  );
}
