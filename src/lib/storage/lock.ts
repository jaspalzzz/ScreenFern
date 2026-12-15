import { recordingLockName } from "./manifest";

const heldCounts = new Map<string, number>();

/** The recordings this tab itself is using right now. */
export const idsHeldHere = (): ReadonlySet<string> => new Set(heldCounts.keys());

/** Marks a recording as in use until the returned function is called. Closing or crashing the tab releases it too. */
export function holdRecording(id: string): Promise<() => void> {
  heldCounts.set(id, (heldCounts.get(id) ?? 0) + 1);
  return new Promise((resolve, reject) => {
    navigator.locks
      .request(
        recordingLockName(id),
        () => new Promise<void>((release) => resolve(release)),
      )
      .catch(reject)
      .finally(() => {
        const left = (heldCounts.get(id) ?? 1) - 1;
        if (left <= 0) heldCounts.delete(id);
        else heldCounts.set(id, left);
      });
  });
}
