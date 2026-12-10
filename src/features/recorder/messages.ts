import type { CapturedSources } from "@/lib/capture/session";
import { CaptureError, type CaptureProblem } from "@/lib/capture/errors";
import { StorageWriteError } from "@/lib/storage/writer";

export type Problem = CaptureProblem | "share-ended" | "webcam-unplugged" | "storage-full" | "storage-failed" | "recorder-stopped";

export const PROBLEM_TEXT: Record<Problem, string> = {
  "not-shared":
    "Nothing was shared, so recording didn't start. Press Start recording and choose a screen, window or tab. If no list appeared, allow your browser to record the screen in your computer's privacy settings.",
  "microphone-blocked": "Your browser is blocking the microphone. Allow it in the address bar, or turn off Microphone, then start again.",
  "camera-blocked": "Your browser is blocking the camera. Allow it in the address bar, or turn off Camera, then start again.",
  "microphone-missing": "No microphone was found. Plug one in, or turn off Microphone, then start again.",
  "camera-missing": "No camera was found. Plug one in, or turn off Camera, then start again.",
  "device-busy": "Your microphone or camera is being used by another app. Close that app, then start again.",
  "sound-unavailable":
    "Your browser couldn't get the computer's sound. Share a single tab instead, or turn off Computer sound, then start again.",
  "cannot-record": "This browser can't record video. Try the latest Chrome or Firefox on a computer.",
  "no-picture": "No picture came from what you shared. If it was a minimised window, open it, then start again.",
  "webcam-blocked": "Your browser is blocking the camera. Allow it in the address bar or your browser's settings, then try again.",
  "webcam-missing": "No camera was found. Connect one, then try again.",
  "webcam-stopped": "Your camera stopped, so the recording ended.",
  unknown: "Recording couldn't start. Reload the page and try again.",
  "share-ended": "You stopped sharing, so the recording ended.",
  "webcam-unplugged": "Your camera stopped. Check that it's connected, then turn it on again.",
  "storage-full": "Your browser ran out of space, so the recording stopped. Everything saved up to that point is here. Private windows have much less room than normal ones.",
  "storage-failed": "Your browser stopped saving, so the recording ended. Everything saved up to that point is here.",
  "recorder-stopped": "Your browser stopped recording. Everything saved up to that point is here.",
};

export function problemFrom(error: unknown): Problem {
  if (error instanceof CaptureError) return error.problem;
  if (error instanceof StorageWriteError) return error.isFull ? "storage-full" : "storage-failed";
  return "unknown";
}

export const LOST_TEXT: Record<keyof CapturedSources, string> = {
  microphone: "Your microphone stopped during this recording.",
  computerSound: "Your computer's sound stopped during this recording.",
  camera: "Your camera stopped during this recording.",
};
