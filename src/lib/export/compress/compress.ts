import { ALL_FORMATS, BlobSource, Conversion, ConversionCanceledError, Input, Mp4OutputFormat, Output, StreamTarget, type StreamTargetChunk } from "mediabunny";
import { failIfAnythingIsLost } from "../nothing-lost";
import { NO_TRIM, isTrimmed, keptPart, type Trim } from "../trim";
import { nextPlan, type Plan, type SourceVideo, type Try } from "./plan";

const MOST_TRIES = 5;
/** When nothing has fitted yet. */
const MOST_TRIES_TO_FIT = 7;
/** How much of the progress bar each try gets of what is left: most are right first or second time. */
const SHARE = 0.6;
/** Too early to tell how big it will be. */
const TOO_EARLY = 0.25;

export interface CompressJob {
  video: Blob;
  trim?: Trim;
  targetBytes: number;
  destination: FileSystemFileHandle;
  onProgress?: (fraction: number) => void;
}

/** Makes an MP4 no bigger than asked, and as close to that as the video can use. */
export async function compressMp4({ video, trim = NO_TRIM, targetBytes, destination, onProgress }: CompressJob): Promise<void> {
  const source = await examine(video, trim);
  const tries: Try[] = [];
  let best = 0;
  let done = 0;
  for (;;) {
    if (tries.length >= (best > 0 ? MOST_TRIES : MOST_TRIES_TO_FIT)) break;
    const plan = nextPlan(source, targetBytes, tries);
    if (!plan) break;
    const share = (1 - done) * SHARE;
    let bytes: number;
    try {
      bytes = await attempt({ video, trim, source, plan, targetBytes, destination, keepAbove: best, onProgress: (fraction) => onProgress?.(done + share * fraction) });
    } catch (error) {
      if (best === 0) throw error;
      // One that fits is already saved, and that beats none.
      console.warn("Could not get any closer to the size", error);
      return;
    }
    done += share;
    tries.push({ plan, bytes });
    if (bytes <= targetBytes) best = Math.max(best, bytes);
  }
  if (best === 0) throw Object.assign(new Error(`The smallest it would go was ${Math.min(...tries.map((t) => t.bytes))} bytes`), { name: "TooBigError" });
}

async function examine(video: Blob, trim: Trim): Promise<SourceVideo> {
  using input = new Input({ source: new BlobSource(video), formats: ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error("The video has no picture");
  const { start, end } = keptPart(trim, await track.computeDuration());
  return {
    seconds: end - start,
    width: await track.getDisplayWidth(),
    height: await track.getDisplayHeight(),
    framesPerSecond: Math.max(1, (await track.computePacketStats(200)).averagePacketRate),
    hasSound: (await input.getPrimaryAudioTrack()) !== null,
  };
}

interface Attempt extends Required<Omit<CompressJob, "onProgress">> {
  source: SourceVideo;
  plan: Plan;
  /** What is already in the destination. Kept unless this is bigger, and still small enough. */
  keepAbove: number;
  onProgress: (fraction: number) => void;
}

const even = (n: number) => Math.max(2, 2 * Math.round(n / 2));

/** Makes it once, and says how big it was. Stops early when it is clearly getting too big, and then that is a guess. */
async function attempt({ video, trim, source, plan, targetBytes, destination, keepAbove, onProgress }: Attempt): Promise<number> {
  using input = new Input({ source: new BlobSource(video), formats: ALL_FORMATS });
  // Nothing reaches the destination until this is closed, so a bad try leaves the last good one alone.
  const file = await destination.createWritable();
  let bytes = 0;
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: false }),
    target: new StreamTarget(
      new WritableStream<StreamTargetChunk>({
        async write(chunk) {
          bytes = Math.max(bytes, chunk.position + chunk.data.byteLength);
          await file.write(chunk);
        },
      }),
      { chunked: true },
    ),
  });
  try {
    const slower = plan.framesPerSecond < source.framesPerSecond - 1;
    const conversion = await Conversion.init({
      input,
      output,
      video: {
        codec: "avc",
        bitrate: plan.picture,
        forceTranscode: true,
        width: even(source.width * plan.scale),
        height: even(source.height * plan.scale),
        fit: "contain",
        frameRate: slower ? plan.framesPerSecond : undefined,
      },
      // A second language would take room from the picture.
      audio: (_track, n) => (n === 1 ? { codec: "aac", bitrate: plan.sound, forceTranscode: true } : { discard: true }),
      trim: isTrimmed(trim) ? { start: trim.start, end: trim.end ?? undefined } : undefined,
      // Hidden extras, such as cover pictures, could be big.
      tags: {},
      showWarnings: false,
    });
    failIfAnythingIsLost(conversion);
    let tooBig = 0;
    conversion.onProgress = (fraction) => {
      onProgress(fraction);
      if (tooBig > 0 || fraction < TOO_EARLY || bytes <= targetBytes) return;
      tooBig = bytes / fraction;
      void conversion.cancel();
    };
    try {
      await conversion.execute();
    } catch (error) {
      if (!(error instanceof ConversionCanceledError) || tooBig === 0) throw error;
      bytes = Math.max(tooBig, targetBytes + 1);
    }
    if (bytes <= targetBytes && bytes > keepAbove) await file.close();
    else await file.abort();
    return bytes;
  } catch (error) {
    if (output.state !== "finalized" && output.state !== "canceled") await output.cancel();
    await file.abort().catch(() => {});
    throw error;
  }
}
