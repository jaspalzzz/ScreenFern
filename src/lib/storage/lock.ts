import { recordingLockName } from "./manifest";

const heldHere = new Set<string>();

/** The recordings this tab itself is using right now. */
export const idsHeldHere = (): ReadonlySet<string> => new Set(heldHere);

/** Marks a recording as in use until the returned function is called. Closing or crashing the tab releases it too. */
export function holdRecording(id: string): Promise<() => void> {
  heldHere.add(id);
  return new Promise((resolve, reject) => {
    navigator.locks
      .request(
        recordingLockName(id),
        () => new Promise<void>((release) => resolve(release)),
      )
      .catch(reject)
      .finally(() => heldHere.delete(id));
  });
}
