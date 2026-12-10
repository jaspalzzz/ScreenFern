"use client";

import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { CAMERA_BORDERS, placeCamera, type CameraLook } from "@/lib/export/camera-look";

export interface FrameSize {
  width: number;
  height: number;
}

const STEP = 0.02;

/** Fits a video of any shape inside the space it is given, so things can be placed on it exactly. */
export function VideoFrame({ size, className, children }: { size: FrameSize; className?: string; children: ReactNode }) {
  const ratio = size.width / size.height;
  return (
    <div className={`grid place-items-center overflow-hidden [container-type:size] ${className ?? ""}`}>
      <div className="relative [container-type:inline-size]" style={{ aspectRatio: ratio, width: `min(100cqw, calc(100cqh * ${ratio}))` }}>
        {children}
      </div>
    </div>
  );
}

interface CameraOnVideoProps {
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  size: FrameSize;
  locked?: boolean;
  children: ReactNode;
}

/** The camera, drawn exactly as the MP4 will show it. Drag it, or use the arrow keys. */
export function CameraOnVideo({ look, onLookChange, size, locked = false, children }: CameraOnVideoProps) {
  const drag = useRef<{ x: number; y: number; centerX: number; centerY: number; frame: DOMRect } | null>(null);
  const box = placeCamera(look, size.width, size.height);
  const center = { centerX: (box.x + box.width / 2) / size.width, centerY: (box.y + box.height / 2) / size.height };
  const inside = (n: number) => Math.min(1, Math.max(0, n));
  const moveTo = (x: number, y: number) => !locked && onLookChange({ ...look, centerX: inside(x), centerY: inside(y) });

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const frame = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!frame || locked || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, ...center, frame };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d) moveTo(d.centerX + (event.clientX - d.x) / d.frame.width, d.centerY + (event.clientY - d.y) / d.frame.height);
  };
  const endDrag = () => {
    drag.current = null;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, [number, number]> = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    moveTo(center.centerX + move[0], center.centerY + move[1]);
  };

  const color = CAMERA_BORDERS[look.border].color;
  return (
    <div
      role="group"
      tabIndex={0}
      aria-label="Your camera. Drag it or use the arrow keys to move it."
      className={`absolute touch-none overflow-hidden select-none ${locked ? "" : "cursor-grab active:cursor-grabbing"}`}
      style={{
        left: `${(100 * box.x) / size.width}%`,
        top: `${(100 * box.y) / size.height}%`,
        width: `${(100 * box.width) / size.width}%`,
        height: `${(100 * box.height) / size.height}%`,
        borderRadius: `${(100 * box.radius) / size.width}cqw`,
        border: color ? `${(100 * box.border) / size.width}cqw solid ${color}` : undefined,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <div className={`size-full ${look.mirror ? "-scale-x-100" : ""}`}>{children}</div>
    </div>
  );
}
