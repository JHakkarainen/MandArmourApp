export type CategoryId =
  | 'helmet'
  | 'collar'
  | 'shoulder_left'
  | 'shoulder_right'
  | 'chest'
  | 'bicep_left'
  | 'bicep_right'
  | 'abdomen'
  | 'forearm_left'
  | 'forearm_right'
  | 'groin'
  | 'hand_left'
  | 'hand_right'
  | 'thigh_left'
  | 'thigh_right'
  | 'shin_left'
  | 'shin_right'
  | 'boot_left'
  | 'boot_right';

export interface PartInstance {
  id: string;
  category: CategoryId;
  /** Base64 data URL of the uploaded SVG. */
  dataUrl: string;
  fileName: string;
  /** Horizontal center, in % of stage width (0–100). */
  x: number;
  /** Vertical center, in % of stage height (0–100). */
  y: number;
  /** Part box size, in % of stage width. The box is square. */
  size: number;
  /** Stacking order (higher renders in front). Always ≥ 1 so parts stay above the silhouette. */
  zIndex: number;
  /** Optional tint color (hex, e.g. "#ef4444"). Absent = keep the SVG's own colors. */
  color?: string;
}
