"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { closeWebcam, listDevices, openWebcam, type Devices, type Webcam, type WebcamChoice } from "@/lib/capture/webcam";
import { problemFrom, type Problem } from "@/features/recorder/messages";
import { useStored } from "@/features/recorder/useStored";

const DEFAULT_CHOICE: WebcamChoice = { cameraId: "", microphoneId: "", microphone: true };

function readChoice(value: unknown): WebcamChoice | null {
  if (typeof value !== "object" || value === null) return null;
  const { cameraId, microphoneId, microphone } = value as Partial<WebcamChoice>;
  return typeof cameraId === "string" && typeof microphoneId === "string" && typeof microphone === "boolean"
    ? { cameraId, microphoneId, microphone }
    : null;
}

type State =
  | { name: "off"; problem: Problem | null }
  /** `before` is what was on until now, when switching to another camera or microphone. */
  | { name: "opening"; before: Webcam | null }
  /**
   * `recording` once it has been handed to a recording, which then closes it.
   * `problem` is why a switch failed, when the one before it was kept.
   */
  | { name: "on"; webcam: Webcam; recording: boolean; problem: Problem | null };

const OFF: State = { name: "off", problem: null };

/** The camera and microphone, from being turned on to being handed over to a recording. */
export function useWebcam() {
  const [state, setState] = useState<State>(OFF);
  const [choice, setChoice] = useStored("screenfern-webcam", DEFAULT_CHOICE, readChoice);
  const [devices, setDevices] = useState<Devices>({ cameras: [], microphones: [] });
  /** Turned on by the person at some point, so it may be turned on again without asking. */
  const [wanted, setWanted] = useState(false);

  /** What this hook itself has open, and so has to close. */
  const mine = useRef<Webcam | null>(null);
  /** Goes up with every change, so that a slow answer to an earlier one is dropped. */
  const turn = useRef(0);

  const letGo = useCallback(() => {
    turn.current++;
    if (mine.current) closeWebcam(mine.current);
    mine.current = null;
  }, []);
  useEffect(() => letGo, [letGo]);

  const open = useCallback(
    async (wish: WebcamChoice): Promise<Webcam | null> => {
      // Phones cannot open a second camera while the first is in use.
      letGo();
      const mineNow = turn.current;
      let webcam: Webcam;
      try {
        webcam = await openWebcam(wish);
      } catch (error) {
        // Something newer has been asked for since, so this no longer matters.
        if (mineNow !== turn.current) return null;
        throw error;
      }
      if (mineNow !== turn.current) {
        closeWebcam(webcam);
        return null;
      }
      mine.current = webcam;
      webcam.picture.getVideoTracks()[0]?.addEventListener("ended", () => {
        // Once handed over, the recording says so itself.
        if (mine.current?.picture !== webcam.picture) return;
        letGo();
        setWanted(false);
        setState({ name: "off", problem: "webcam-unplugged" });
      });
      webcam.microphone?.getAudioTracks()[0]?.addEventListener("ended", () => {
        if (mine.current?.picture !== webcam.picture) return;
        mine.current = { ...webcam, microphone: null, microphoneProblem: "missing" };
        setState({ name: "on", webcam: mine.current, recording: false, problem: null });
      });
      listDevices()
        .then(setDevices)
        .catch((error: unknown) => console.warn("Could not list the cameras", error));
      return webcam;
    },
    [letGo],
  );

  const turnOn = useCallback(
    /** If it fails, goes back to `fallBack`, which worked before. */
    async (wish: WebcamChoice = choice, fallBack: WebcamChoice | null = null) => {
      let problem: Problem;
      setState((now) => ({ name: "opening", before: now.name === "on" ? now.webcam : now.name === "opening" ? now.before : null }));
      setWanted(true);
      try {
        const webcam = await open(wish);
        if (webcam) setState({ name: "on", webcam, recording: false, problem: null });
        return;
      } catch (error) {
        console.warn("The camera did not open", error);
        problem = problemFrom(error);
      }
      try {
        const webcam = fallBack && (await open(fallBack));
        if (fallBack && !webcam) return;
        if (fallBack && webcam) {
          setChoice(fallBack);
          return setState({ name: "on", webcam, recording: false, problem });
        }
      } catch (error) {
        console.warn("The camera used before did not open either", error);
      }
      setWanted(false);
      setState({ name: "off", problem });
    },
    [choice, open, setChoice],
  );

  const turnOff = useCallback(() => {
    letGo();
    setWanted(false);
    setState(OFF);
  }, [letGo]);

  /** Closes the camera until it is needed again, as while watching a recording. */
  const rest = useCallback(() => {
    letGo();
    setState(OFF);
  }, [letGo]);

  /** Hands the camera to a recording, opening it first if need be. */
  const handOver = useCallback(async (): Promise<Webcam> => {
    const webcam = mine.current ?? (await open(choice));
    if (!webcam) throw new Error("The camera was changed while it was opening");
    mine.current = null;
    setWanted(true);
    setState({ name: "on", webcam, recording: true, problem: null });
    return webcam;
  }, [choice, open]);

  const isOn = state.name === "on";
  useEffect(() => {
    if (!isOn) return;
    const refresh = () => listDevices().then(setDevices).catch((error: unknown) => console.warn("Could not list the cameras", error));
    navigator.mediaDevices.addEventListener("devicechange", refresh);
    return () => navigator.mediaDevices.removeEventListener("devicechange", refresh);
  }, [isOn]);

  return {
    state,
    choice,
    devices,
    wanted,
    turnOn,
    turnOff,
    rest,
    handOver,
    change: (change: Partial<WebcamChoice>) => {
      const next = { ...choice, ...change };
      setChoice(next);
      void turnOn(next, choice);
    },
  };
}
