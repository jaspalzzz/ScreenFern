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
  | "webcam-blocked"
  | "webcam-missing"
  | "webcam-stopped"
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

/** For a camera recorded by itself, where the advice cannot be to turn the camera off. */
export function fromWebcamError(error: unknown): CaptureError {
  const { problem } = fromDeviceError(error, "camera");
  if (problem === "camera-blocked") return new CaptureError("webcam-blocked", { cause: error });
  if (problem === "camera-missing") return new CaptureError("webcam-missing", { cause: error });
  return new CaptureError(problem, { cause: error });
}
