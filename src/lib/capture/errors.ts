export type CaptureProblem =
  | "not-shared"
  | "microphone-blocked"
  | "camera-blocked"
  | "microphone-missing"
  | "camera-missing"
  | "device-busy"
  | "sound-unavailable"
  | "cannot-record"
  | "no-picture"
  | "unknown";

export class CaptureError extends Error {
  constructor(
    readonly problem: CaptureProblem,
    options?: ErrorOptions,
  ) {
    super(`Capture failed: ${problem}`, options);
    this.name = "CaptureError";
  }
}

const nameOf = (error: unknown) => (error instanceof Error || error instanceof DOMException ? error.name : "");

export function fromScreenError(error: unknown, wantedSound: boolean): CaptureError {
  const name = nameOf(error);
  // Cancelling the picker and the system refusing both arrive as NotAllowedError.
  if (name === "NotAllowedError" || name === "AbortError") return new CaptureError("not-shared", { cause: error });
  if (name === "NotReadableError" && wantedSound) return new CaptureError("sound-unavailable", { cause: error });
  return new CaptureError("unknown", { cause: error });
}

export function fromDeviceError(error: unknown, device: "microphone" | "camera"): CaptureError {
  switch (nameOf(error)) {
    case "NotAllowedError":
      return new CaptureError(`${device}-blocked`, { cause: error });
    case "NotFoundError":
      return new CaptureError(`${device}-missing`, { cause: error });
    case "NotReadableError":
    case "AbortError":
      return new CaptureError("device-busy", { cause: error });
    default:
      return new CaptureError("unknown", { cause: error });
  }
}
