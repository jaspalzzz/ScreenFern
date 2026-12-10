"use client";

import { useEffect, useRef } from "react";
import type { FrameSize } from "./VideoFrame";

interface StreamVideoProps {
  stream: MediaStream;
  label: string;
  className: string;
  onSize?: (size: FrameSize) => void;
}

export function StreamVideo({ stream, label, className, onSize }: StreamVideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
  }, [stream]);
  return (
    <video
      ref={video}
      aria-label={label}
      className={className}
      autoPlay
      muted
      playsInline
      onResize={({ currentTarget: { videoWidth: width, videoHeight: height } }) => width > 0 && onSize?.({ width, height })}
    />
  );
}
