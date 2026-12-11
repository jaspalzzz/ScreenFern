import { ALL_FORMATS, BlobSource, Input, VideoSampleSink } from "mediabunny";
import { keptPart, NO_TRIM, type Trim } from "../trim";
import { GifEncoder } from "./encoder";

export interface GifOptions {
  /** Pixels along the longer side. A smaller video is never enlarged. */
  longSide: number;
  framesPerSecond: number;
}

export interface GifJob {
  video: Blob;
  trim?: Trim;
  options: GifOptions;
  destination: FileSystemFileHandle;
  onProgress?: (fraction: number) => void;
}

export async function exportGif({ video, trim = NO_TRIM, options, destination, onProgress }: GifJob): Promise<void> {
  using input = new Input({ source: new BlobSource(video), formats: ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track || !(await track.canDecode())) throw new Error("This browser cannot read the video's picture");

  const { start, end } = keptPart(trim, await track.computeDuration());
  const { framesPerSecond, longSide } = options;
  const count = Math.max(1, Math.round((end - start) * framesPerSecond));
  const firstFrame = await track.getFirstTimestamp();
  const times = Array.from({ length: count }, (_, i) => Math.max(firstFrame, start + i / framesPerSecond));
  const hundredths = (frame: number) => Math.round((100 * frame) / framesPerSecond);

  const [fullWidth, fullHeight] = [await track.getDisplayWidth(), await track.getDisplayHeight()];
  const scale = Math.min(1, longSide / Math.max(fullWidth, fullHeight));
  const [width, height] = [fullWidth, fullHeight].map((n) => Math.max(1, Math.round(n * scale))) as [number, number];
  const context = new OffscreenCanvas(width, height).getContext("2d", { alpha: false, willReadFrequently: true });
  if (!context) throw new Error("The browser could not draw the video");
  context.imageSmoothingQuality = "high";

  const gif = new GifEncoder(width, height);
  const file = await destination.createWritable();
  try {
    await file.write(gif.start());
    let frame = 0;
    for await (const sample of new VideoSampleSink(track).samplesAtTimestamps(times)) {
      if (sample) {
        sample.draw(context, 0, 0, width, height);
        sample.close();
        const bytes = gif.add(context.getImageData(0, 0, width, height).data, hundredths(frame));
        if (bytes) await file.write(bytes);
      }
      onProgress?.(++frame / count);
    }
    await file.write(gif.finish(hundredths(count)));
    await file.close();
  } catch (error) {
    await file.abort().catch(() => {});
    throw error;
  }
}
