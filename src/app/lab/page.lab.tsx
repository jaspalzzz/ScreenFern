"use client";

// Development-only page for the proof tests. next.config.ts keeps it out of production builds.
import { useEffect, useRef, useState } from "react";
import { RecordingSession, type SessionOptions } from "@/lib/capture/session";
import { detectSupport } from "@/lib/capture/support";
import { DEFAULT_LOOK } from "@/lib/export/camera-look";
import { runExport } from "@/lib/export/run-export";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { deleteRecording, findSaved, readSource } from "@/lib/storage/recordings";

interface LabState {
  savedBytes: number;
  errors: string[];
}

function createLab(flash: (on: boolean) => void) {
  const state: LabState = { savedBytes: 0, errors: [] };
  let session: RecordingSession | null = null;
  return {
    state,
    support: detectSupport,
    unfinished: async () => (await findSaved()).flatMap((r) => r.manifest ?? []),
    remove: deleteRecording,
    async start(options: SessionOptions) {
      session = await RecordingSession.prepare(options, {
        onSaved: (bytes) => (state.savedBytes = bytes),
        onError: (error) => state.errors.push(`${error.name}: ${error.message}`),
        onPictureEnded: () => state.errors.push("share ended"),
      });
      await session.record();
      return { id: session.id, captured: session.captured };
    },
    stop: () => session!.stop(),
    async export(manifest: RecordingManifest) {
      const read = (kind: string) => manifest.sources.find((s) => s.kind === kind);
      const screen = read("screen")!;
      const camera = read("camera");
      const destination = await (await navigator.storage.getDirectory()).getFileHandle("lab.mp4", { create: true });
      const began = performance.now();
      await runExport({
        screen: await readSource(manifest.id, screen.fileName),
        camera: camera && {
          file: await readSource(manifest.id, camera.fileName),
          delaySeconds: (camera.startOffsetMs - screen.startOffsetMs) / 1000,
          look: DEFAULT_LOOK,
        },
        destination,
      });
      return { seconds: (performance.now() - began) / 1000, bytes: (await destination.getFile()).size };
    },
    /** Times a bubble export of two ready-made files, so speed can be compared between machines. */
    async timeBubble(screen: Blob, camera: Blob) {
      const destination = await (await navigator.storage.getDirectory()).getFileHandle("lab.mp4", { create: true });
      const began = performance.now();
      await runExport({ screen, camera: { file: camera, delaySeconds: 0, look: DEFAULT_LOOK }, destination });
      return { seconds: (performance.now() - began) / 1000, bytes: (await destination.getFile()).size };
    },
    async download(recordingId?: string, fileName?: string) {
      const file =
        recordingId && fileName
          ? await readSource(recordingId, fileName)
          : await (await (await navigator.storage.getDirectory()).getFileHandle("lab.mp4")).getFile();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
    },
    /** A white flash and a beep at the same instant, once a second, to measure sound sync. */
    async startSyncPattern() {
      const context = new AudioContext();
      await context.resume();
      setInterval(() => {
        const tone = context.createOscillator();
        tone.connect(context.destination);
        tone.start();
        tone.stop(context.currentTime + 0.1);
        flash(true);
        setTimeout(() => flash(false), 100);
      }, 1000);
    },
  };
}

declare global {
  interface Window {
    lab?: ReturnType<typeof createLab>;
  }
}

export default function LabPage() {
  const area = useRef<HTMLDivElement>(null);
  const [support, setSupport] = useState("");
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    document.title = "ScreenFern lab";
    window.lab = createLab((on) => {
      if (area.current) area.current.style.background = on ? "#fff" : "#000";
    });
    void detectSupport().then((s) => setSupport(JSON.stringify(s, null, 2)));
  }, []);

  const run = (label: string, action: () => Promise<unknown>) => async () => {
    try {
      const result = await action();
      setLog((l) => [...l, `${label}: ${JSON.stringify(result) ?? "ok"}`]);
    } catch (error) {
      setLog((l) => [...l, `${label} failed: ${String(error)}`]);
    }
  };
  const lab = () => window.lab!;
  const button = "border-2 border-ink px-3 py-2";

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Proof tests (development only)</h1>
      <div ref={area} className="my-4 h-64 bg-black" />
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={run("start", () => lab().start({ microphone: true, camera: false, computerSound: true }))}>Record</button>
        <button className={button} onClick={run("start", () => lab().start({ microphone: true, camera: true, computerSound: true }))}>Record with camera</button>
        <button className={button} onClick={run("stop", async () => lab().export(await lab().stop()))}>Stop and make MP4</button>
        <button className={button} onClick={run("download", () => lab().download())}>Download MP4</button>
        <button className={button} onClick={run("unfinished", () => lab().unfinished())}>Find unfinished</button>
        <button className={button} onClick={run("recover", async () => lab().export((await lab().unfinished())[0]!))}>Recover newest</button>
        <button className={button} onClick={run("sync", () => lab().startSyncPattern())}>Flash and beep</button>
      </div>
      <pre className="mt-4 text-sm">{support}</pre>
      <ul className="mt-4 text-sm">{log.map((line, i) => <li key={i}>{line}</li>)}</ul>
    </main>
  );
}
