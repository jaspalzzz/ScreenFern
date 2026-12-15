import { describe, expect, it, vi } from "vitest";
import { holdRecording, idsHeldHere } from "../src/lib/storage/lock";

describe("holdRecording", () => {
  it("keeps an id marked as held when overlapping holds release out of order", async () => {
    const queues = new Map<string, Promise<void>>();
    const request = vi.fn((name: string, callback: () => Promise<void>) => {
      const prev = queues.get(name) ?? Promise.resolve();
      const next = prev.then(() => callback());
      queues.set(name, next.catch(() => {}));
      return next;
    });
    vi.stubGlobal("navigator", { locks: { request } });

    try {
      const first = holdRecording("rec-1");
      const second = holdRecording("rec-1");
      const releaseFirst = await first;
      releaseFirst();
      const releaseSecond = await second;

      // After the first hold finishes, the second hold is still active and must remain in idsHeldHere.
      expect(idsHeldHere().has("rec-1")).toBe(true);

      releaseSecond();
      await queues.get("screenfern-recording-rec-1");
      await new Promise((r) => setTimeout(r, 0));
      expect(idsHeldHere().has("rec-1")).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
