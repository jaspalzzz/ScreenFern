export interface CaptureSupport {
  screen: boolean;
  /** Whether sharing can include sound. Being able to is no promise; what was really captured is checked again. */
  computerSound: boolean;
  camera: boolean;
  record: boolean;
  storage: boolean;
  /** Whether the browser can turn the recording into an H.264 MP4 itself. */
  encodeH264: boolean;
  encodeAac: boolean;
}

/** What this browser says it can do. */
export async function detectSupport(): Promise<CaptureSupport> {
  const devices = navigator.mediaDevices as MediaDevices | undefined;
  return {
    screen: typeof devices?.getDisplayMedia === "function",
    // The only advance sign of sound sharing: browsers without it do not know this constraint.
    computerSound: "suppressLocalAudioPlayback" in (devices?.getSupportedConstraints?.() ?? {}),
    camera: typeof devices?.getUserMedia === "function",
    record: typeof MediaRecorder === "function",
    storage: typeof navigator.storage?.getDirectory === "function" && typeof FileSystemFileHandle === "function",
    encodeH264: await supports(() =>
      VideoEncoder.isConfigSupported({ codec: "avc1.640028", width: 1920, height: 1080, bitrate: 5e6, framerate: 30 }),
    ),
    encodeAac: await supportsAac(),
  };
}

export function supportsAac(): Promise<boolean> {
  return supports(() =>
    AudioEncoder.isConfigSupported({ codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 128e3 }),
  );
}

async function supports(check: () => Promise<{ supported?: boolean }>): Promise<boolean> {
  try {
    return (await check()).supported === true;
  } catch {
    return false;
  }
}
