import { holdRecording } from "../storage/lock";
import { MANIFEST_FILE, RECORDINGS_DIR, type RecordingManifest, type SourceKind } from "../storage/manifest";
import { deleteRecording } from "../storage/recordings";
import { StorageWriter } from "../storage/writer";
import { CaptureError, fromDeviceError, fromScreenError } from "./errors";
import { extensionFor, pickVideoFormat } from "./formats";
import { Stopwatch } from "./stopwatch";

const PIECE_MS = 1000;
const SCREEN_BITRATE = 5_000_000;
const CAMERA_BITRATE = 1_500_000;
const SOUND_BITRATE = 128_000;
/** Larger pictures are scaled down by the browser; above this, export is too slow on ordinary laptops. */
const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1080;
const FRAME_RATE = 30;
const START_TIMEOUT_MS = 6000;

export interface SessionOptions {
  microphone: boolean;
  camera: boolean;
  computerSound: boolean;
  /** Test override; normal recordings pick the format themselves. */
  mimeType?: string;
}

export interface SessionEvents {
  /** Bytes confirmed on disk, across all sources. */
  onSaved?: (totalBytes: number) => void;
  /** The person ended sharing from the browser's own bar. */
  onShareEnded?: () => void;
  /** A sound source or the camera stopped while the screen carries on. */
  onSourceLost?: (source: keyof CapturedSources) => void;
  onError?: (error: Error) => void;
}

/** What the browser actually gave us, which can be less than was asked for. */
export interface CapturedSources {
  microphone: boolean;
  camera: boolean;
  computerSound: boolean;
}

interface SourceRecorder {
  fileName: string;
  recorder: MediaRecorder;
  stopped: Promise<void>;
  /** Resolves when every piece produced so far is on disk. */
  writes: Promise<void>;
  savedBytes: number;
}

// Present in Chrome and Edge only; keeps the person on this page after they pick something to share.
declare class CaptureController extends EventTarget {
  setFocusBehavior(behavior: "no-focus-change"): void;
}

/**
 * One recording, from the share picker to saved files: `prepare` opens the sources, `record` starts saving them,
 * `stop` finishes. The camera is saved apart from the screen and joined at export.
 */
export class RecordingSession {
  readonly id = crypto.randomUUID();
  readonly captured: CapturedSources;
  private readonly writer = new StorageWriter();
  private readonly watch = new Stopwatch();
  private readonly recorders: SourceRecorder[] = [];
  private readonly manifest: RecordingManifest;
  private audioContext: AudioContext | null = null;
  private micMeter: AnalyserNode | null = null;
  private releaseLock: () => void = () => {};
  private stopping: Promise<RecordingManifest> | null = null;
  private failed = false;

  private constructor(
    readonly screen: MediaStream,
    private readonly microphone: MediaStream | null,
    readonly camera: MediaStream | null,
    private readonly mimeType: string | undefined,
    private readonly events: SessionEvents,
  ) {
    this.captured = {
      computerSound: screen.getAudioTracks().length > 0,
      microphone: microphone !== null,
      camera: camera !== null,
    };
    this.manifest = { version: 1, id: this.id, createdAt: new Date().toISOString(), status: "recording", sources: [] };
    screen.getVideoTracks()[0]?.addEventListener("ended", () => this.events.onShareEnded?.());
    const watchFor = (track: MediaStreamTrack | undefined, source: keyof CapturedSources) =>
      track?.addEventListener("ended", () => this.events.onSourceLost?.(source));
    watchFor(screen.getAudioTracks()[0], "computerSound");
    watchFor(microphone?.getAudioTracks()[0], "microphone");
    watchFor(camera?.getVideoTracks()[0], "camera");
  }

  static async prepare(options: SessionOptions, events: SessionEvents = {}): Promise<RecordingSession> {
    const opened: MediaStream[] = [];
    const keep = (stream: MediaStream) => {
      opened.push(stream);
      return stream;
    };
    try {
      // The share picker must open first: browsers only allow it straight after a click.
      const screen = keep(await openScreen(options.computerSound));
      const microphone = options.microphone ? keep(await openDevice("microphone")) : null;
      const camera = options.camera ? keep(await openDevice("camera")) : null;
      // Sharing can be ended while the device prompts are still open.
      if (screen.getVideoTracks()[0]?.readyState !== "live") throw new CaptureError("not-shared");
      return new RecordingSession(screen, microphone, camera, options.mimeType, events);
    } catch (error) {
      opened.forEach(stopTracks);
      throw error;
    }
  }

  get elapsedMs(): number {
    return this.watch.elapsedMs;
  }

  /** How loud the microphone is right now, 0 to 1, or null when it is off or cannot be measured. */
  get microphoneLevel(): number | null {
    if (!this.micMeter) return null;
    const samples = new Float32Array(this.micMeter.fftSize);
    this.micMeter.getFloatTimeDomainData(samples);
    return Math.min(1, samples.reduce((peak, s) => Math.max(peak, Math.abs(s)), 0));
  }

  async record(): Promise<void> {
    try {
      // Sharing can end during the countdown.
      if (this.screen.getVideoTracks()[0]?.readyState !== "live") throw new CaptureError("not-shared");
      this.releaseLock = await holdRecording(this.id);
      const sound = await this.joinSound();
      const picture = this.screen.getVideoTracks();
      this.addRecorder("screen", new MediaStream(sound ? [...picture, sound] : picture), SCREEN_BITRATE);
      if (this.camera) this.addRecorder("camera", this.camera, CAMERA_BITRATE);
      // Written first, so a crash in the very first second still leaves something to find.
      await this.saveManifest();
      await this.startRecorders();
      await this.saveManifest();
    } catch (error) {
      await this.discard();
      throw error;
    }
  }

  pause() {
    this.watch.pause();
    for (const { recorder } of this.recorders) if (recorder.state === "recording") recorder.pause();
  }

  resume() {
    for (const { recorder } of this.recorders) if (recorder.state === "paused") recorder.resume();
    this.watch.start();
  }

  /** Safe to call more than once: ending sharing and pressing Stop can happen together. */
  stop(): Promise<RecordingManifest> {
    this.stopping ??= this.finish();
    return this.stopping;
  }

  /** Ends a session that never started recording. */
  async cancel(): Promise<void> {
    await this.release();
  }

  private async finish(): Promise<RecordingManifest> {
    this.watch.pause();
    this.stopRecorders();
    await Promise.all(this.recorders.map((r) => r.stopped));
    await Promise.all(this.recorders.map((r) => r.writes));
    // After a failed write the manifest stays "recording", so what was saved is still offered back.
    try {
      if (!this.failed) {
        this.manifest.status = "complete";
        this.manifest.durationMs = this.watch.elapsedMs;
        await this.saveManifest();
      }
    } catch (error) {
      // The video itself is on disk; only its "complete" mark is missing.
      console.warn("Could not mark the recording complete", error);
    } finally {
      await this.release();
    }
    return this.manifest;
  }

  private async discard() {
    this.stopRecorders();
    await this.release();
    await deleteRecording(this.id).catch((error: unknown) => console.warn("Could not remove a failed recording", error));
  }

  /** A recorder takes one sound track, so microphone and computer sound are mixed into one. */
  private async joinSound(): Promise<MediaStreamTrack | null> {
    const mic = this.microphone?.getAudioTracks()[0];
    const computer = this.screen.getAudioTracks()[0];
    if (!mic) return computer ?? null;

    const context = new AudioContext();
    this.audioContext = context;
    await context.resume();
    try {
      const source = context.createMediaStreamSource(new MediaStream([mic]));
      this.micMeter = context.createAnalyser();
      source.connect(this.micMeter);
      if (!computer) return mic;
      const output = context.createMediaStreamDestination();
      source.connect(output);
      context.createMediaStreamSource(new MediaStream([computer])).connect(output);
      return output.stream.getAudioTracks()[0] ?? null;
    } catch (error) {
      // Only the level meter is lost here; losing a sound source must stop the recording instead.
      if (computer) throw error;
      console.warn("The microphone level cannot be shown", error);
      this.micMeter = null;
      return mic;
    }
  }

  private addRecorder(kind: SourceKind, stream: MediaStream, videoBitsPerSecond: number) {
    const mimeType = pickVideoFormat((type) => MediaRecorder.isTypeSupported(type), this.mimeType);
    if (!mimeType) throw new CaptureError("cannot-record");
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond, audioBitsPerSecond: SOUND_BITRATE });
    const fileName = `${kind}.${extensionFor(mimeType)}`;
    const source: SourceRecorder = {
      fileName,
      recorder,
      stopped: new Promise((resolve) => recorder.addEventListener("stop", () => resolve(), { once: true })),
      writes: Promise.resolve(),
      savedBytes: 0,
    };
    recorder.addEventListener("dataavailable", ({ data }) => {
      if (data.size > 0) source.writes = source.writes.then(() => this.savePiece(source, data));
    });
    recorder.addEventListener("error", () => this.fail(new Error(`The ${kind} recorder stopped unexpectedly`)));
    this.recorders.push(source);
    this.manifest.sources.push({ kind, fileName, mimeType: recorder.mimeType || mimeType, startOffsetMs: 0 });
  }

  private async startRecorders() {
    const begin = performance.now();
    const started = this.recorders.map(
      ({ recorder }, index) =>
        new Promise<void>((resolve, reject) => {
          recorder.addEventListener("error", () => reject(new CaptureError("cannot-record")), { once: true });
          recorder.addEventListener(
            "start",
            () => {
              this.manifest.sources[index]!.startOffsetMs = performance.now() - begin;
              resolve();
            },
            { once: true },
          );
        }),
    );
    for (const { recorder } of this.recorders) recorder.start(PIECE_MS);
    await Promise.race([Promise.all(started), noPicture()]);
    this.watch.start();
  }

  private stopRecorders() {
    for (const { recorder } of this.recorders) if (recorder.state !== "inactive") recorder.stop();
  }

  private async savePiece(source: SourceRecorder, piece: Blob) {
    if (this.failed) return;
    try {
      source.savedBytes = await this.writer.append([RECORDINGS_DIR, this.id, source.fileName], await piece.arrayBuffer());
      this.events.onSaved?.(this.recorders.reduce((sum, r) => sum + r.savedBytes, 0));
    } catch (error) {
      this.fail(error instanceof Error ? error : new Error(String(error)));
    }
  }

  private async saveManifest() {
    await this.writer.replace([RECORDINGS_DIR, this.id, MANIFEST_FILE], JSON.stringify(this.manifest));
  }

  private fail(error: Error) {
    if (this.failed) return;
    this.failed = true;
    this.events.onError?.(error);
  }

  private async release() {
    for (const stream of [this.screen, this.microphone, this.camera]) if (stream) stopTracks(stream);
    await this.audioContext?.close();
    this.audioContext = null;
    this.micMeter = null;
    this.releaseLock();
    await this.writer.close();
  }
}

/** A minimised window sends no picture, and a recorder with no picture never starts. */
const noPicture = () =>
  new Promise<never>((_, reject) => setTimeout(() => reject(new CaptureError("no-picture")), START_TIMEOUT_MS));

const stopTracks = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop());

async function openScreen(sound: boolean): Promise<MediaStream> {
  const options: DisplayMediaStreamOptions & { controller?: CaptureController } = {
    video: { frameRate: { ideal: FRAME_RATE, max: FRAME_RATE }, width: { max: MAX_WIDTH }, height: { max: MAX_HEIGHT } },
    audio: sound,
  };
  if (typeof CaptureController === "function") {
    options.controller = new CaptureController();
    options.controller.setFocusBehavior("no-focus-change");
  }
  try {
    return await navigator.mediaDevices.getDisplayMedia(options);
  } catch (error) {
    throw fromScreenError(error, sound);
  }
}

async function openDevice(device: "microphone" | "camera"): Promise<MediaStream> {
  const constraints: MediaStreamConstraints =
    device === "microphone"
      ? { audio: { echoCancellation: true, noiseSuppression: true } }
      : { video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: FRAME_RATE } } };
  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (error) {
    throw fromDeviceError(error, device);
  }
}
