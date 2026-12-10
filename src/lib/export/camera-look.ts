/** How the camera looks on top of the screen video. The preview and the MP4 both use this, so they always match. */
export const CAMERA_SHAPES = {
  circle: { label: "Circle", aspect: 1, rounding: 0.5 },
  rounded: { label: "Rounded", aspect: 1, rounding: 0.18 },
  square: { label: "Square", aspect: 1, rounding: 0 },
  wide: { label: "Wide", aspect: 16 / 9, rounding: 0.1 },
  tall: { label: "Tall", aspect: 3 / 4, rounding: 0.1 },
} as const satisfies Record<string, { label: string; aspect: number; rounding: number }>;

export const CAMERA_BORDERS = {
  none: { label: "None", color: null },
  white: { label: "White", color: "#ffffff" },
  black: { label: "Black", color: "#0e0e0e" },
  green: { label: "Green", color: "#1f7a4d" },
} as const satisfies Record<string, { label: string; color: string | null }>;

export type CameraShape = keyof typeof CAMERA_SHAPES;
export type CameraBorder = keyof typeof CAMERA_BORDERS;

export interface CameraLook {
  visible: boolean;
  shape: CameraShape;
  border: CameraBorder;
  mirror: boolean;
  /** Length of the shorter side, as a fraction of the video's shorter side. */
  size: number;
  /** Centre, as a fraction of the video's width and height. Pulled in from the edges when it would not fit. */
  centerX: number;
  centerY: number;
}

export const MIN_SIZE = 0.14;
export const MAX_SIZE = 0.5;
const EDGE_GAP = 0.03;
const BORDER_WIDTH = 0.03;

export const DEFAULT_LOOK: CameraLook = {
  visible: true,
  shape: "circle",
  border: "none",
  mirror: false,
  size: 0.26,
  centerX: 1,
  centerY: 1,
};

export const CORNERS = [
  { label: "Top left", centerX: 0, centerY: 0 },
  { label: "Top right", centerX: 1, centerY: 0 },
  { label: "Bottom left", centerX: 0, centerY: 1 },
  { label: "Bottom right", centerX: 1, centerY: 1 },
] as const;

export interface CameraBox {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  border: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Where the camera goes, in pixels of a video this big. Always fully inside it. */
export function placeCamera(look: CameraLook, videoWidth: number, videoHeight: number): CameraBox {
  const { aspect, rounding } = CAMERA_SHAPES[look.shape];
  const shorter = Math.min(videoWidth, videoHeight);
  const gap = EDGE_GAP * shorter;
  const [roomX, roomY] = [videoWidth - 2 * gap, videoHeight - 2 * gap];

  const short = clamp(look.size, MIN_SIZE, MAX_SIZE) * shorter;
  let width = aspect >= 1 ? short * aspect : short;
  let height = aspect >= 1 ? short : short / aspect;
  const fit = Math.min(1, roomX / width, roomY / height);
  width = Math.round(width * fit);
  height = Math.round(height * fit);

  const side = Math.min(width, height);
  return {
    width,
    height,
    x: Math.round(clamp(look.centerX * videoWidth - width / 2, gap, gap + roomX - width)),
    y: Math.round(clamp(look.centerY * videoHeight - height / 2, gap, gap + roomY - height)),
    radius: side * rounding,
    border: CAMERA_BORDERS[look.border].color ? Math.max(2, Math.round(side * BORDER_WIDTH)) : 0,
  };
}

/** The largest centred part of a picture with this shape, so faces are never stretched. */
export function coverCrop(width: number, height: number, aspect: number) {
  const w = Math.min(width, height * aspect);
  const h = w / aspect;
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
}

/** Reads a look saved on an earlier visit, or null when it is not usable. */
export function readLook(value: unknown): CameraLook | null {
  if (typeof value !== "object" || value === null) return null;
  const look = { ...DEFAULT_LOOK, ...value };
  const valid =
    typeof look.visible === "boolean" &&
    typeof look.mirror === "boolean" &&
    Object.hasOwn(CAMERA_SHAPES, look.shape) &&
    Object.hasOwn(CAMERA_BORDERS, look.border) &&
    [look.size, look.centerX, look.centerY].every(Number.isFinite);
  return valid ? look : null;
}
