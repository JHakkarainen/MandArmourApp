import type { PartInstance } from '../types';
import { SILHOUETTE_H, SILHOUETTE_SRC, SILHOUETTE_W } from '../constants';

const f = (n: number) => n.toFixed(2);

/** Splits an SVG document into its outer <svg> opening tag and inner markup. */
function splitSvg(text: string): { openTag: string; inner: string } | null {
  const m = text.match(/^[\s\S]*?<svg[^>]*>[\s\S]*<\/svg>[\s\S]*$/i);
  if (!m) return null;
  const body = m[0];
  const open = body.match(/<svg[^>]*>/i);
  if (!open) return null;
  const inner = body
    .slice(open[0].length, body.lastIndexOf('</svg>'))
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .trim();
  return { openTag: open[0], inner };
}

/** Decodes a base64 `data:image/svg+xml` URL back to SVG text. */
function dataUrlToSvgText(dataUrl: string): string | null {
  const m = dataUrl.match(/^data:image\/svg\+xml(?:;[^,;]*)*;base64,(.+)$/i);
  if (!m) return null;
  try {
    const bin = atob(m[1]);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

/** Reads a part's drawing size from its <svg> tag (viewBox, then width/height). */
function svgViewBox(openTag: string): [number, number] {
  const vb = openTag.match(/viewBox\s*=\s*["']\s*[-\d.eE+]+\s+[-\d.eE+]+\s+([\d.eE+]+)\s+([\d.eE+]+)\s*["']/i);
  if (vb) return [parseFloat(vb[1]), parseFloat(vb[2])];
  const w = openTag.match(/width\s*=\s*["']\s*([\d.eE+]+)(?:px)?\s*["']/i);
  const h = openTag.match(/height\s*=\s*["']\s*([\d.eE+]+)(?:px)?\s*["']/i);
  if (w && h && parseFloat(w[1]) > 0 && parseFloat(h[1]) > 0) {
    return [parseFloat(w[1]), parseFloat(h[1])];
  }
  return [100, 100];
}

/**
 * Builds a vector tint for a part: a <mask> containing a white-forced copy of
 * the artwork, plus a colored <rect> using that mask. Stays fully vector.
 * Returns null when the SVG cannot be decoded, in which case the caller
 * falls back to the plain <image> rendering.
 */
function tintedPartMarkup(p: PartInstance, idx: number): string | null {
  const text = dataUrlToSvgText(p.dataUrl);
  if (!text) return null;
  const s = splitSvg(text);
  if (!s) return null;
  const [vbW, vbH] = svgViewBox(s.openTag);
  const cx = (p.x / 100) * SILHOUETTE_W;
  const cy = (p.y / 100) * SILHOUETTE_H;
  const w = (p.size / 100) * SILHOUETTE_W;
  const x = cx - w / 2;
  const y = cy - w / 2;
  const maskId = `tint${idx}`;
  const scopeId = `tintscope${idx}`;
  return (
    `  <defs>\n` +
    `    <mask id="${maskId}" maskUnits="userSpaceOnUse" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}">\n` +
    `      <svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" ` +
    `viewBox="0 0 ${f(vbW)} ${f(vbH)}" preserveAspectRatio="xMidYMid meet" overflow="visible">\n` +
    `        <style>#${scopeId} *{fill:#fff !important;stroke:#fff !important}</style>\n` +
    `        <g id="${scopeId}">${s.inner}</g>\n` +
    `      </svg>\n` +
    `    </mask>\n` +
    `  </defs>\n` +
    `  <rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" fill="${p.color}" mask="url(#${maskId})"/>`
  );
}

/** A part as an <image> reference (original colors, vector inside the data URL). */
function imagePartMarkup(p: PartInstance): string {
  const cx = (p.x / 100) * SILHOUETTE_W;
  const cy = (p.y / 100) * SILHOUETTE_H;
  const w = (p.size / 100) * SILHOUETTE_W;
  const x = cx - w / 2;
  const y = cy - w / 2;
  return (
    `  <image xlink:href="${p.dataUrl}" href="${p.dataUrl}" ` +
    `x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" ` +
    `preserveAspectRatio="xMidYMid meet"/>`
  );
}

/** Fetches the silhouette and returns only its inner markup (outer <svg> stripped). */
async function silhouetteInner(): Promise<string> {
  const res = await fetch(SILHOUETTE_SRC);
  if (!res.ok) throw new Error(`Failed to load silhouette (HTTP ${res.status})`);
  const text = await res.text();
  const s = splitSvg(text);
  if (!s) throw new Error('Could not parse the silhouette SVG');
  return s.inner;
}

/** Builds a standalone SVG string: silhouette + every part, in the 195×600 space. */
export async function buildCompositeSvg(parts: PartInstance[]): Promise<string> {
  const inner = await silhouetteInner();
  const pieces = parts
    .slice()
    .sort((a, b) => a.zIndex - b.zIndex || a.id.localeCompare(b.id))
    .map((p, i) => (p.color ? tintedPartMarkup(p, i) ?? imagePartMarkup(p) : imagePartMarkup(p)))
    .join('\n');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
      `viewBox="0 0 ${SILHOUETTE_W} ${SILHOUETTE_H}" width="${SILHOUETTE_W * 2}" height="${SILHOUETTE_H * 2}">`,
    inner,
    pieces,
    `</svg>`,
  ].join('\n');
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Downloads the composite as an editable SVG file. */
export async function downloadSvg(parts: PartInstance[]): Promise<void> {
  const svg = await buildCompositeSvg(parts);
  downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'armor-composite.svg');
}

/** Rasterises the composite to a PNG (2× silhouette resolution by default). */
export async function downloadPng(parts: PartInstance[], scale = 2): Promise<void> {
  const svg = await buildCompositeSvg(parts);
  const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to rasterise the composite SVG'));
    img.src = svgUrl;
  });
  const w = SILHOUETTE_W * scale;
  const h = SILHOUETTE_H * scale;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available');
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG encoding failed');
  downloadBlob(blob, 'armor-composite.png');
}
