import { describe, expect, it } from "vitest";
import { parseManifest, type RecordingManifest } from "../src/lib/storage/manifest";

const valid: RecordingManifest = {
  version: 1,
  id: "a",
  createdAt: "2026-12-10T00:00:00.000Z",
  status: "recording",
  sources: [{ kind: "screen", fileName: "screen.webm", mimeType: "video/webm", startOffsetMs: 12 }],
};

describe("parseManifest", () => {
  it("reads a manifest back", () => {
    expect(parseManifest(JSON.stringify(valid))).toEqual(valid);
  });

  it.each([
    ["an empty file", ""],
    ["a file cut short by a crash", JSON.stringify(valid).slice(0, 40)],
    ["null", "null"],
    ["another version", JSON.stringify({ ...valid, version: 2 })],
    ["a bad source", JSON.stringify({ ...valid, sources: [{ kind: "screen" }] })],
  ])("ignores %s", (_name, text) => {
    expect(parseManifest(text)).toBeNull();
  });
});
