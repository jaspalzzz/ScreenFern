"use client";

import type { CameraLook } from "@/lib/export/camera-look";
import type { Trim } from "@/lib/export/trim";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { Player } from "./Player";
import { useSourceUrl } from "./useSourceUrl";

interface RecordingPlayerProps {
  manifest: RecordingManifest;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  trim: Trim;
  onTrimChange: (trim: Trim) => void;
  locked: boolean;
}

/** Plays a saved recording. */
export function RecordingPlayer({ manifest, look, onLookChange, trim, onTrimChange, locked }: RecordingPlayerProps) {
  const screen = manifest.sources.find((s) => s.kind === "screen");
  const camera = manifest.sources.find((s) => s.kind === "camera");
  const url = useSourceUrl(manifest.id, screen?.fileName);
  const cameraUrl = useSourceUrl(manifest.id, camera?.fileName);
  return (
    <Player
      noun="recording"
      url={url}
      seconds={(manifest.durationMs ?? 0) / 1000}
      camera={screen && camera && { url: cameraUrl, delaySeconds: (camera.startOffsetMs - screen.startOffsetMs) / 1000, look, onLookChange }}
      trim={trim}
      onTrimChange={onTrimChange}
      locked={locked}
    />
  );
}
