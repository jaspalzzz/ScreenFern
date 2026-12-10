import { fromWebcamError } from "./errors";
import { stopTracks } from "./tracks";

export interface WebcamChoice {
  /** Empty means whichever the browser prefers. */
  cameraId: string;
  microphoneId: string;
  microphone: boolean;
}

export interface Webcam {
  picture: MediaStream;
  microphone: MediaStream | null;
  /** Why there is no microphone, when one was asked for. */
  microphoneProblem: "blocked" | "missing" | null;
}

export interface Devices {
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
}

const FRAME_RATE = 30;

const pictureWanted = (id: string): MediaTrackConstraints => ({
  deviceId: id ? { ideal: id } : undefined,
  width: { ideal: 1280, max: 1920 },
  height: { ideal: 720, max: 1920 },
  frameRate: { ideal: FRAME_RATE, max: FRAME_RATE },
});

const soundWanted = (id: string): MediaTrackConstraints => ({
  deviceId: id ? { ideal: id } : undefined,
  echoCancellation: true,
  noiseSuppression: true,
});

/** Opens the camera, with the microphone if wanted. A missing or blocked microphone does not stop the camera. */
export async function openWebcam({ cameraId, microphoneId, microphone }: WebcamChoice): Promise<Webcam> {
  const video = pictureWanted(cameraId);
  let microphoneProblem: Webcam["microphoneProblem"] = null;
  if (microphone) {
    try {
      // Asking for both at once means one question from the browser, not two.
      return split(await navigator.mediaDevices.getUserMedia({ video, audio: soundWanted(microphoneId) }));
    } catch (error) {
      const name = error instanceof Error || error instanceof DOMException ? error.name : "";
      if (name === "NotFoundError") microphoneProblem = "missing";
      else if (name === "NotAllowedError" && (await isBlocked("microphone"))) microphoneProblem = "blocked";
      else throw fromWebcamError(error);
    }
  }
  try {
    return { ...split(await navigator.mediaDevices.getUserMedia({ video })), microphoneProblem };
  } catch (error) {
    throw fromWebcamError(error);
  }
}

function split(stream: MediaStream): Webcam {
  const sound = stream.getAudioTracks();
  return { picture: new MediaStream(stream.getVideoTracks()), microphone: sound.length > 0 ? new MediaStream(sound) : null, microphoneProblem: null };
}

export function closeWebcam({ picture, microphone }: Webcam) {
  stopTracks(picture);
  if (microphone) stopTracks(microphone);
}

/** Whether the person has already said no, rather than just closed the question. */
async function isBlocked(device: "microphone" | "camera"): Promise<boolean> {
  try {
    return (await navigator.permissions.query({ name: device as PermissionName })).state === "denied";
  } catch {
    return false;
  }
}

/** Only worth asking for once the camera is on: until then browsers hide the names. */
export async function listDevices(): Promise<Devices> {
  const all = await navigator.mediaDevices.enumerateDevices();
  const named = (kind: MediaDeviceKind) => all.filter((d) => d.kind === kind && d.deviceId !== "");
  return { cameras: named("videoinput"), microphones: named("audioinput") };
}

/** Whether the picture comes from a camera facing away from the person, as on the back of a phone. */
export const facesAway = (picture: MediaStream) => picture.getVideoTracks()[0]?.getSettings().facingMode === "environment";
