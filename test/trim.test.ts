import { describe, expect, it } from "vitest";
import { NO_TRIM, isTrimmed, keptPart, readTrim, withEnd, withStart } from "../src/lib/export/trim";

describe("trim", () => {
  it("keeps everything until told otherwise", () => {
    expect(keptPart(NO_TRIM, 60)).toEqual({ start: 0, end: 60 });
    expect(isTrimmed(NO_TRIM)).toBe(false);
  });

  it("moves either end", () => {
    const trim = withEnd(withStart(NO_TRIM, 5, 60), 40, 60);
    expect(trim).toEqual({ start: 5, end: 40 });
    expect(isTrimmed(trim)).toBe(true);
  });

  it("never lets the ends meet or cross", () => {
    expect(withStart({ start: 0, end: 10 }, 50, 60).start).toBe(9.5);
    expect(withEnd({ start: 10, end: null }, 2, 60).end).toBe(10.5);
  });

  it("drops a trim dragged back to the ends", () => {
    const trim = withEnd(withStart({ start: 5, end: 40 }, 0.02, 60), 59.98, 60);
    expect(isTrimmed(trim)).toBe(false);
  });

  it("copes with a saved trim that no longer fits, and very short recordings", () => {
    expect(keptPart({ start: 50, end: 80 }, 20)).toEqual({ start: 19.5, end: 20 });
    expect(keptPart(NO_TRIM, 0.2)).toEqual({ start: 0, end: 0.2 });
    expect(keptPart(NO_TRIM, 0)).toEqual({ start: 0, end: 0 });
  });

  it.each([null, "x", {}, { start: -1, end: null }, { start: 5, end: 2 }, { start: 0 }])("refuses a saved %j", (value) => {
    expect(readTrim(value)).toBeNull();
  });
});
