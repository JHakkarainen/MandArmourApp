import { useCallback, useEffect, useState } from 'react';
import type { CategoryId, PartInstance } from '../types';
import { CATEGORY_MAP, STORAGE_KEY } from '../constants';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `p_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** Coerces an unknown stored value to a finite number, or falls back. */
function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

/**
 * Validates one stored entry and repairs it. Returns null for entries that
 * are unusable (no dataUrl / unknown category). This guards against data left
 * behind by older app versions, where fields like zIndex could be missing or
 * 0 — a part with z below the silhouette used to end up hidden behind it.
 */
function sanitize(raw: unknown): PartInstance | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const e = raw as Record<string, unknown>;
  const def = typeof e.category === 'string' ? CATEGORY_MAP[e.category as CategoryId] : undefined;
  if (!def || typeof e.dataUrl !== 'string' || !e.dataUrl) return null;

  const color = typeof e.color === 'string' && HEX_RE.test(e.color) ? e.color : undefined;
  return {
    id: typeof e.id === 'string' ? e.id : makeId(),
    category: def.id,
    dataUrl: e.dataUrl,
    fileName: typeof e.fileName === 'string' && e.fileName ? e.fileName : 'part.svg',
    x: clamp(num(e.x, def.anchorX), 0, 100),
    y: clamp(num(e.y, def.anchorY), 0, 100),
    size: clamp(num(e.size, def.defaultSize), 2, 100),
    zIndex: Math.max(1, Math.round(num(e.zIndex, def.baseZ))),
    ...(color ? { color } : {}),
  };
}

function loadInitial(): PartInstance[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitize).filter((p): p is PartInstance => p !== null);
  } catch {
    return [];
  }
}

export interface UseParts {
  parts: PartInstance[];
  /** Adds (or replaces, per category) a part and returns the created instance. */
  addPart: (category: CategoryId, dataUrl: string, fileName: string) => PartInstance;
  removePart: (id: string) => void;
  movePart: (id: string, x: number, y: number) => void;
  setSize: (id: string, size: number) => void;
  /** Tints a part (hex color), or passes null to restore the SVG's own colors. */
  setColor: (id: string, color: string | null) => void;
  resetPosition: (id: string) => void;
  bringToFront: (id: string) => void;
  clearAll: () => void;
}

export function useParts(): UseParts {
  const [parts, setParts] = useState<PartInstance[]>(loadInitial);

  // Persist the build so a refresh (or closing the phone) keeps the work.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parts));
    } catch {
      // Storage full or unavailable (private mode) — keep working in memory.
    }
  }, [parts]);

  const addPart = useCallback((category: CategoryId, dataUrl: string, fileName: string) => {
    const def = CATEGORY_MAP[category];
    const part: PartInstance = {
      id: makeId(),
      category,
      dataUrl,
      fileName,
      x: def.anchorX,
      y: def.anchorY,
      size: def.defaultSize,
      zIndex: def.baseZ,
    };
    // One piece per category: replace whatever was there before.
    setParts((prev) => [...prev.filter((p) => p.category !== category), part]);
    return part;
  }, []);

  const removePart = useCallback((id: string) => {
    setParts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const movePart = useCallback((id: string, x: number, y: number) => {
    setParts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, x: clamp(x, 0, 100), y: clamp(y, 0, 100) } : p)),
    );
  }, []);

  const setSize = useCallback((id: string, size: number) => {
    setParts((prev) => prev.map((p) => (p.id === id ? { ...p, size: clamp(size, 2, 100) } : p)));
  }, []);

  const setColor = useCallback((id: string, color: string | null) => {
    setParts((prev) =>
      prev.map((p) => (p.id === id ? (color ? { ...p, color } : { ...p, color: undefined }) : p)),
    );
  }, []);

  const resetPosition = useCallback((id: string) => {
    setParts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const def = CATEGORY_MAP[p.category];
        return { ...p, x: def.anchorX, y: def.anchorY, size: def.defaultSize, zIndex: def.baseZ };
      }),
    );
  }, []);

  const bringToFront = useCallback((id: string) => {
    setParts((prev) => {
      const maxZ = prev.reduce((m, p) => Math.max(m, p.zIndex), 0);
      return prev.map((p) => (p.id === id ? { ...p, zIndex: maxZ + 1 } : p));
    });
  }, []);

  const clearAll = useCallback(() => {
    setParts([]);
  }, []);

  return { parts, addPart, removePart, movePart, setSize, setColor, resetPosition, bringToFront, clearAll };
}
