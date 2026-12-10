import { AudioSample, CustomAudioDecoder, type AudioCodec, type EncodedPacket } from "mediabunny";

/** Sound this late has had something go missing before it; anything less is only uneven timing. */
const GAP_SECONDS = 0.1;

/** How many pieces may wait to be decoded, so that a long recording is not all taken into memory at once. */
const MAX_WAITING = 8;

const SILK_MS = [10, 20, 40, 60];
const HYBRID_MS = [10, 20];
const CELT_MS = [2.5, 5, 10, 20];

/** How long a piece of Opus sound plays for, read from its first bytes (RFC 6716, section 3.1). */
export function opusSeconds(data: Uint8Array): number {
  const first = data[0];
  if (first === undefined) return 0;
  const config = first >> 3;
  const sizes = config < 12 ? SILK_MS : config < 16 ? HYBRID_MS : CELT_MS;
  const ms = sizes[config % sizes.length]!;
  const arrangement = first & 3;
  const frames = arrangement === 0 ? 1 : arrangement === 3 ? (data[1] ?? 0) & 63 : 2;
  return (frames * ms) / 1000;
}

/**
 * Decodes sound without losing track of time. When a busy computer drops some of the microphone, Chrome's own decoder
 * still times what follows as if nothing were missing, which would leave the rest of the MP4 out of step with the
 * picture. This starts it again after each gap, so that Mediabunny sees the gap and fills it with silence.
 */
export class OpusDecoder extends CustomAudioDecoder {
  private decoder: AudioDecoder | null = null;
  private failure: Error | null = null;
  /** Where the sound since the last gap began. */
  private start = 0;
  /** Where the sound decoded so far, or due to be, ends. Null when the next piece starts afresh. */
  private expected: number | null = null;
  /** Where the next decoded sound goes. */
  private position = 0;
  /** How long the first piece should be. The decoder may cut its beginning off. */
  private firstSeconds: number | null = null;

  static override supports(codec: AudioCodec): boolean {
    return codec === "opus" && typeof AudioDecoder === "function";
  }

  private wake: () => void = () => {};

  override init() {
    this.decoder = new AudioDecoder({
      output: (data) => this.place(data),
      error: (error) => {
        this.failure = error;
        this.onError(error);
        this.wake();
      },
    });
    this.decoder.addEventListener("dequeue", () => this.wake());
    this.decoder.configure(this.config);
  }

  override async decode(packet: EncodedPacket) {
    while (!this.failure && this.decoder!.decodeQueueSize > MAX_WAITING) {
      await new Promise<void>((resolve) => {
        this.wake = resolve;
      });
    }
    if (this.failure) throw this.failure;
    const seconds = opusSeconds(packet.data);
    if (this.expected !== null && packet.timestamp - this.expected > GAP_SECONDS) await this.flush();
    if (this.expected === null) {
      this.expected = this.position = this.start = packet.timestamp;
      this.firstSeconds = seconds;
    }
    this.expected += seconds;
    // Some decoders cannot cope with times below zero.
    this.decoder!.decode(packet.clone({ timestamp: packet.timestamp - this.start }).toEncodedAudioChunk());
  }

  override async flush() {
    await this.decoder!.flush();
    if (this.failure) throw this.failure;
    this.expected = null;
    this.firstSeconds = null;
  }

  override close() {
    if (this.decoder?.state !== "closed") this.decoder?.close();
  }

  private place(data: AudioData) {
    const sample = new AudioSample(data);
    if (this.firstSeconds !== null) {
      this.position += Math.max(0, this.firstSeconds - sample.duration);
      this.firstSeconds = null;
    }
    sample.setTimestamp(this.position);
    this.position += sample.duration;
    this.onSample(sample);
  }
}
