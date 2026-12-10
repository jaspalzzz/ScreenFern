/** How loud a sound is right now, from 0 to 1. */
export function readLevel(meter: AnalyserNode): number {
  const samples = new Float32Array(meter.fftSize);
  meter.getFloatTimeDomainData(samples);
  return Math.min(1, samples.reduce((peak, s) => Math.max(peak, Math.abs(s)), 0));
}

/** Measures a microphone that is not being recorded yet. Call `close` when finished with it. */
export function measureLevel(stream: MediaStream): { read: () => number; close: () => void } {
  const context = new AudioContext();
  const meter = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(meter);
  void context.resume();
  return { read: () => readLevel(meter), close: () => void context.close() };
}
