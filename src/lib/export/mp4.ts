import {
  ALL_FORMATS,
  BlobSource,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  VideoSampleSink,
  registerDecoder,
  type ConversionVideoOptions,
  type VideoSample,
} from "mediabunny";
import { NO_TRIM, isTrimmed, type Trim } from "./trim";
import { bitrateLike } from "./bitrate";
import { OpusDecoder } from "./opus-decoder";
import { CAMERA_BORDERS, coverCrop, placeCamera, type CameraLook } from "./camera-look";

registerDecoder(OpusDecoder);

/**
 * A little above what is recorded, so joining the camera costs no visible quality. Stating any bitrate also matters for
 * speed: without one Chrome uses constant quality, whose encoder takes 5 to 12 seconds to start.
 */
const RECORDING_BITRATE = 6_000_000;

export interface CameraOverlay {
  file: Blob;
  /** How much later than the screen the camera started; negative when it started first. */
  delaySeconds: number;
  look: CameraLook;
}

export interface Mp4Job {
  screen: Blob;
  camera?: CameraOverlay;
  trim?: Trim;
  /** For videos not recorded here: matches how detailed they are. */
  keepQuality?: boolean;
  destination: FileSystemFileHandle;
  onProgress?: (fraction: number) => void;
}

/** Writes an H.264/AAC MP4. Video that is already H.264 is copied, not re-encoded, unless the camera is drawn on it. */
export async function exportMp4({ screen, camera, trim = NO_TRIM, keepQuality = false, destination, onProgress }: Mp4Job): Promise<void> {
  using input = new Input({ source: new BlobSource(screen), formats: ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error("The recording has no picture");

  const overlay = camera ? await CameraDrawer.open(camera, trim.start) : null;
  // A copy can only begin at certain frames, so it would hide what was trimmed off inside the file. Making the video
  // again leaves nothing of it behind.
  const remake = overlay !== null || trim.start > 0 || (await track.getCodec()) !== "avc";
  const bitrate = remake && keepQuality ? bitrateLike(screen.size, (await track.computeDuration()) - (await track.getFirstTimestamp())) : RECORDING_BITRATE;
  // Even naming a bitrate makes Mediabunny give up copying.
  const video: ConversionVideoOptions = remake ? { codec: "avc", bitrate, forceTranscode: true } : { codec: "avc" };
  // H.264 cannot have an odd number of pixels across or down, so leave the last one off.
  const [width, height] = [await track.getDisplayWidth(), await track.getDisplayHeight()];
  if (remake && (width % 2 === 1 || height % 2 === 1)) video.crop = { left: 0, top: 0, width: width - (width % 2), height: height - (height % 2) };
  if (overlay) video.process = (sample) => overlay.draw(sample);

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: false }),
    target: new StreamTarget(await destination.createWritable(), { chunked: true }),
  });
  try {
    const conversion = await Conversion.init({
      input,
      output,
      video,
      audio: { codec: "aac" },
      trim: isTrimmed(trim) ? { start: trim.start, end: trim.end ?? undefined } : undefined,
      copy: { boundaryPolicy: "shrink" },
      showWarnings: false,
    });
    // Some phones add a second sound track that no browser understands. Only losing all the sound, or the picture, matters.
    const missing = conversion.discardedTracks.filter(({ track }) => !conversion.utilizedTracks.some(({ type }) => type === track.type));
    const lost = missing.map((d) => `${d.track.type}: ${d.reason}`);
    if (!conversion.isValid || lost.length > 0) throw new Error(`This browser cannot make the MP4 (${lost.join(", ")})`);
    conversion.onProgress = (fraction) => onProgress?.(fraction);
    await conversion.execute();
  } catch (error) {
    if (output.state !== "finalized" && output.state !== "canceled") await output.cancel();
    throw error;
  } finally {
    await overlay?.close();
  }
}

/** Draws the camera onto each screen frame. */
class CameraDrawer {
  private canvas: OffscreenCanvas | null = null;
  private current: VideoSample | null = null;
  private next: VideoSample | null = null;

  private constructor(
    private readonly input: Input,
    private readonly frames: AsyncGenerator<VideoSample, void, unknown>,
    private readonly overlay: CameraOverlay,
    /** Where in the recording the MP4 begins. */
    private readonly startSeconds: number,
  ) {}

  static async open(overlay: CameraOverlay, startSeconds: number): Promise<CameraDrawer> {
    const input = new Input({ source: new BlobSource(overlay.file), formats: ALL_FORMATS });
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("The camera recording has no picture");
    const from = Math.max(0, startSeconds - overlay.delaySeconds);
    return new CameraDrawer(input, new VideoSampleSink(track).samples(from), overlay, startSeconds);
  }

  async draw(sample: VideoSample): Promise<OffscreenCanvas> {
    const width = sample.displayWidth;
    const height = sample.displayHeight;
    this.canvas ??= new OffscreenCanvas(width, height);
    const context = this.canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("The browser could not draw the camera");
    // A shared window can be resized mid-recording: fit the new shape inside the first one, never stretch it.
    const scale = Math.min(this.canvas.width / width, this.canvas.height / height);
    const [w, h] = [width * scale, height * scale];
    context.fillStyle = "#000";
    context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    sample.draw(context, (this.canvas.width - w) / 2, (this.canvas.height - h) / 2, w, h);

    const face = await this.frameAt(sample.timestamp + this.startSeconds - this.overlay.delaySeconds);
    if (face) {
      const { look } = this.overlay;
      const box = placeCamera(look, this.canvas.width, this.canvas.height);
      const [w, h] = [box.width - 2 * box.border, box.height - 2 * box.border];
      const crop = coverCrop(face.displayWidth, face.displayHeight, w / h);
      context.save();
      const color = CAMERA_BORDERS[look.border].color;
      if (color) {
        context.fillStyle = color;
        context.beginPath();
        context.roundRect(box.x, box.y, box.width, box.height, box.radius);
        context.fill();
      }
      // From here on, 0,0 is the top left of the picture inside the border.
      context.translate(box.x + box.border, box.y + box.border);
      context.beginPath();
      context.roundRect(0, 0, w, h, Math.max(0, box.radius - box.border));
      context.clip();
      if (look.mirror) {
        context.translate(w, 0);
        context.scale(-1, 1);
      }
      face.draw(context, crop.x, crop.y, crop.width, crop.height, 0, 0, w, h);
      context.restore();
    }
    return this.canvas;
  }

  async close() {
    await this.frames.return();
    this.current?.close();
    this.next?.close();
    this.input.dispose();
  }

  /** The latest camera frame at or before this time, or null before the camera started. */
  private async frameAt(seconds: number): Promise<VideoSample | null> {
    for (;;) {
      this.next ??= (await this.frames.next()).value ?? null;
      if (!this.next || this.next.timestamp > seconds) return this.current;
      this.current?.close();
      this.current = this.next;
      this.next = null;
    }
  }
}
