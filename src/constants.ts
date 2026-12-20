import type { CategoryId } from './types';

/** Native coordinate space of the base silhouette (width × height). */
export const SILHOUETTE_W = 195;
export const SILHOUETTE_H = 600;

/** URL of the base silhouette (served from /public). */
export const SILHOUETTE_SRC = '/silhouette-men.svg';

/** localStorage key used to persist the current build. */
export const STORAGE_KEY = 'mandoplanner.parts.v1';

export interface CategoryDef {
  id: CategoryId;
  label: string;
  /** Default anchor (part center) as % of the stage box. */
  anchorX: number;
  anchorY: number;
  /** Default part box size as % of stage width (box is square). */
  defaultSize: number;
  /** Default stacking (higher = in front). */
  baseZ: number;
}

/**
 * The 19 armor categories, in UI order.
 *
 * "L"/"R" refer to the sides as seen in the image (screen left / right).
 * The anchor + defaultSize give each piece a sensible starting position on
 * the 195×600 silhouette; the user can always drag to fine-tune.
 */
export const CATEGORIES: CategoryDef[] = [
  { id: 'helmet',         label: 'Helmet',         anchorX: 50, anchorY: 9,  defaultSize: 20, baseZ: 12 },
  { id: 'collar',         label: 'Collar',         anchorX: 50, anchorY: 21, defaultSize: 18, baseZ: 7 },
  { id: 'shoulder_left',  label: 'Shoulder (L)',   anchorX: 29, anchorY: 27, defaultSize: 17, baseZ: 11 },
  { id: 'shoulder_right', label: 'Shoulder (R)',   anchorX: 71, anchorY: 27, defaultSize: 17, baseZ: 11 },
  { id: 'chest',          label: 'Chest',          anchorX: 50, anchorY: 34, defaultSize: 30, baseZ: 6 },
  { id: 'bicep_left',     label: 'Bicep (L)',      anchorX: 24, anchorY: 35, defaultSize: 15, baseZ: 8 },
  { id: 'bicep_right',    label: 'Bicep (R)',      anchorX: 76, anchorY: 35, defaultSize: 15, baseZ: 8 },
  { id: 'abdomen',        label: 'Abdomen',        anchorX: 50, anchorY: 46, defaultSize: 26, baseZ: 5 },
  { id: 'forearm_left',   label: 'Forearm (L)',    anchorX: 21, anchorY: 47, defaultSize: 13, baseZ: 9 },
  { id: 'forearm_right',  label: 'Forearm (R)',    anchorX: 79, anchorY: 47, defaultSize: 13, baseZ: 9 },
  { id: 'groin',          label: 'Groin',          anchorX: 50, anchorY: 57, defaultSize: 20, baseZ: 4 },
  { id: 'hand_left',      label: 'Hand (L)',       anchorX: 17, anchorY: 58, defaultSize: 11, baseZ: 10 },
  { id: 'hand_right',     label: 'Hand (R)',       anchorX: 83, anchorY: 58, defaultSize: 11, baseZ: 10 },
  { id: 'thigh_left',     label: 'Thigh (L)',      anchorX: 39, anchorY: 68, defaultSize: 16, baseZ: 3 },
  { id: 'thigh_right',    label: 'Thigh (R)',      anchorX: 61, anchorY: 68, defaultSize: 16, baseZ: 3 },
  { id: 'shin_left',      label: 'Shin (L)',       anchorX: 40, anchorY: 81, defaultSize: 13, baseZ: 2 },
  { id: 'shin_right',     label: 'Shin (R)',       anchorX: 60, anchorY: 81, defaultSize: 13, baseZ: 2 },
  { id: 'boot_left',      label: 'Boot (L)',       anchorX: 39, anchorY: 93, defaultSize: 15, baseZ: 1 },
  { id: 'boot_right',     label: 'Boot (R)',       anchorX: 61, anchorY: 93, defaultSize: 15, baseZ: 1 },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryDef> = CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<CategoryId, CategoryDef>,
);
