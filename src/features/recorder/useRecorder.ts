"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CapturedSources, RecordingSession, SessionEvents } from "@/lib/capture/session";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { keepSaved } from "@/lib/storage/recordings";
import { StorageWriteError } from "@/lib/storage/writer";
import { problemFrom, type Problem } from "./messages";
import { useWakeLock } from "./useWakeLock";

const COUNTDOWN_SECONDS = 3;

export interface StartRequest {
  prepare: (events: SessionEvents) => Promise<RecordingSession>;
  /** Ask before going on if the computer's sound turns out not to be there. */
  wantsComputerSound?: boolean;
  /** What to say if the picture ends by itself. */
  pictureEnded: Problem;
}

export type RecorderPhase =
  | { name: "idle"; problem: Problem | null }
  | { name: "choosing" }
  /** Computer sound was asked for but the browser did not share any. */
  | { name: "no-sound"; session: RecordingSession }
  | { name: "countdown"; session: RecordingSession; seconds: number }
  /** Too late to cancel: files are being opened. */
  | { name: "starting" }
  | { name: "live"; session: RecordingSession; paused: boolean }
  | { name: "finishing"; session: RecordingSession }
  /** `isNew` right after recording, until another recording is opened. */
  | { name: "review"; manifest: RecordingManifest; isNew: boolean; problem: Problem | null; downloadNow: boolean };

/** The names of the phases before anything is recorded. */
export const BEFORE_RECORDING: readonly string[] = ["idle", "choosing", "no-sound", "countdown", "starting"];

/** Runs the recorder from Start to a finished recording. */
export function useRecorder() {
  const [phase, setPhase] = useState<RecorderPhase>({ name: "idle", problem: null });
  const [savedBytes, setSavedBytes] = useState(0);
  const [lost, setLost] = useState<readonly (keyof CapturedSources)[]>([]);
  /** The last recording made since the page opened. */
  const [newId, setNewId] = useState<string>();
  // The session's own events arrive outside React, so they read the latest phase here.
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  /** Something that went wrong while files were being opened; acted on once recording has begun. */
  const early = useRef<Problem | null>(null);

  const finish = useCallback(async (session: RecordingSession, problem: Problem | null) => {
    if (phaseRef.current.name !== "live") return;
    phaseRef.current = { name: "finishing", session };
    setPhase(phaseRef.current);
    try {
      const manifest = await session.stop();
      void keepSaved().catch((error: unknown) => console.warn("Could not ask to keep recordings", error));
      setNewId(manifest.id);
      setPhase({ name: "review", manifest, isNew: true, problem, downloadNow: false });
    } catch (error) {
      console.error("Finishing the recording failed", error);
      setPhase({ name: "idle", problem: "storage-failed" });
    }
  }, []);

  const cancel = useCallback(async (session: RecordingSession, problem: Problem | null) => {
    phaseRef.current = { name: "idle", problem };
    setPhase(phaseRef.current);
    await session.cancel();
  }, []);

  const start = useCallback(
    async ({ prepare, wantsComputerSound = false, pictureEnded }: StartRequest) => {
      setSavedBytes(0);
      setLost([]);
      early.current = null;
      setPhase({ name: "choosing" });
      let session: RecordingSession | null = null;
      const end = (problem: Problem) => {
        const { name } = phaseRef.current;
        if (!session) return;
        if (name === "starting") early.current = problem;
        else if (name === "live") void finish(session, problem);
        else if (name === "no-sound" || name === "countdown") void cancel(session, pictureEnded === "share-ended" ? "not-shared" : pictureEnded);
      };
      try {
        session = await prepare({
          onSaved: setSavedBytes,
          onSourceLost: (source) => setLost((list) => [...list, source]),
          onPictureEnded: () => end(pictureEnded),
          onError: (error) => end(error instanceof StorageWriteError ? problemFrom(error) : "recorder-stopped"),
        });
        const missingSound = wantsComputerSound && !session.captured.computerSound;
        setPhase(
          missingSound ? { name: "no-sound", session } : { name: "countdown", session, seconds: COUNTDOWN_SECONDS },
        );
      } catch (error) {
        console.warn("Recording did not start", error);
        setPhase({ name: "idle", problem: problemFrom(error) });
      }
    },
    [cancel, finish],
  );

  // Count down once a second, then record.
  useEffect(() => {
    if (phase.name !== "countdown") return;
    const { session, seconds } = phase;
    const timer = setTimeout(async () => {
      if (seconds > 1) return setPhase({ name: "countdown", session, seconds: seconds - 1 });
      phaseRef.current = { name: "starting" };
      setPhase(phaseRef.current);
      try {
        await session.record();
        phaseRef.current = { name: "live", session, paused: false };
        setPhase(phaseRef.current);
        if (early.current) void finish(session, early.current);
      } catch (error) {
        console.error("Recording could not begin", error);
        setPhase({ name: "idle", problem: problemFrom(error) });
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [finish, phase]);

  const recording = phase.name === "live" || phase.name === "finishing";
  useEffect(() => {
    if (!recording) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [recording]);

  useWakeLock(phase.name === "live" && !phase.paused);

  const review = useCallback((manifest: RecordingManifest, { downloadNow = false } = {}) => {
    setLost([]);
    setPhase({ name: "review", manifest, isNew: false, problem: null, downloadNow });
  }, []);
  const reset = useCallback(() => setPhase({ name: "idle", problem: null }), []);

  return {
    phase,
    savedBytes,
    lost,
    newId,
    start,
    recordAnyway: () => {
      if (phase.name === "no-sound") setPhase({ name: "countdown", session: phase.session, seconds: COUNTDOWN_SECONDS });
    },
    cancel: () => {
      if (phase.name === "no-sound" || phase.name === "countdown") void cancel(phase.session, null);
    },
    togglePause: () => {
      if (phase.name !== "live") return;
      if (phase.paused) phase.session.resume();
      else phase.session.pause();
      setPhase({ ...phase, paused: !phase.paused });
    },
    stop: () => {
      if (phase.name === "live") void finish(phase.session, null);
    },
    review,
    reset,
  };
}
