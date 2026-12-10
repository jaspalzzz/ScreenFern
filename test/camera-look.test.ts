import { describe, expect, it } from "vitest";
import { CAMERA_BORDERS, CAMERA_SHAPES, DEFAULT_LOOK, coverCrop, placeCamera, readLook, type CameraBorder, type CameraShape } from "../src/lib/export/camera-look";

const shapes = Object.keys(CAMERA_SHAPES) as CameraShape[];

describe("placeCamera", () => {
  it.each(shapes.flatMap((shape) => [[shape, 1920, 1080], [shape, 400, 900], [shape, 1728, 1080]] as const))(
    "keeps a %s inside a %dx%d video wherever it is put, at any size",
    (shape, w, h) => {
      for (const [centerX, centerY] of [[0, 0], [1, 1], [0.5, 0.5], [-3, 9]] as const)
        for (const size of [0, 0.2, 5]) {
          const b = placeCamera({ ...DEFAULT_LOOK, shape, size, centerX, centerY }, w, h);
          expect(b.x).toBeGreaterThanOrEqual(0);
          expect(b.y).toBeGreaterThanOrEqual(0);
          expect(b.x + b.width).toBeLessThanOrEqual(w);
          expect(b.y + b.height).toBeLessThanOrEqual(h);
          expect(b.width / b.height).toBeCloseTo(CAMERA_SHAPES[shape].aspect, 1);
        }
    },
  );

  it("centres on the chosen point", () => {
    const b = placeCamera({ ...DEFAULT_LOOK, size: 0.2, centerX: 0.5, centerY: 0.5 }, 1920, 1080);
    expect(b).toMatchObject({ width: 216, height: 216, x: 852, y: 432, radius: 108, border: 0 });
  });

  it("leaves room for a border only when there is one", () => {
    for (const border of Object.keys(CAMERA_BORDERS) as CameraBorder[])
      expect(placeCamera({ ...DEFAULT_LOOK, border }, 1920, 1080).border > 0).toBe(border !== "none");
  });
});

describe("coverCrop", () => {
  it("takes the middle of the picture", () => {
    expect(coverCrop(640, 480, 1)).toEqual({ x: 80, y: 0, width: 480, height: 480 });
    expect(coverCrop(480, 640, 1)).toEqual({ x: 0, y: 80, width: 480, height: 480 });
    expect(coverCrop(640, 480, 16 / 9)).toEqual({ x: 0, y: 60, width: 640, height: 360 });
  });
});

describe("readLook", () => {
  it("accepts a saved look and fills in what is missing", () => {
    expect(readLook({ shape: "wide" })).toEqual({ ...DEFAULT_LOOK, shape: "wide" });
  });
  it.each([null, "x", { shape: "star" }, { shape: "toString" }, { size: "big" }, { border: 3 }])("refuses %j", (value) => {
    expect(readLook(value)).toBeNull();
  });
});
