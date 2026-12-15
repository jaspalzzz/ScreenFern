"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RecordingSession } from "@/lib/capture/session";
import { detectSupport } from "@/lib/capture/support";
import { facesAway } from "@/lib/capture/webcam";
import { DEFAULT_LOOK, readLook } from "@/lib/export/camera-look";
import { LowSpace } from "@/features/recorder/LowSpace";
import { LOST_TEXT, PROBLEM_TEXT } from "@/features/recorder/messages";
import { Notice } from "@/features/recorder/Notice";
import { Promises } from "@/features/recorder/Promises";
import { RecordingControls } from "@/features/recorder/RecordingControls";
import { Review } from "@/features/recorder/Review";
import { SavedHere } from "@/features/recorder/SavedHere";
import { StreamVideo } from "@/features/recorder/StreamVideo";
import { BEFORE_RECORDING, useRecorder } from "@/features/recorder/useRecorder";
import { useRecordingClock } from "@/features/recorder/useRecordingClock";
import { useRecordingsAddress } from "@/features/recorder/useRecordingsAddress";
import { useStored } from "@/features/recorder/useStored";
import { VideoFrame } from "@/features/recorder/VideoFrame";
import { MicLevel } from "./MicLevel";
import { useWebcam } from "./useWebcam";

/** Records the camera by itself. `about` steps aside once recording starts. */
export function WebcamRecorder({ about }: { about: ReactNode }) {
  const recorder = useRecorder();
  const { phase, review, reset } = recorder;
  const cam = useWebcam();
  const idle = phase.name === "idle";
  const before = BEFORE_RECORDING.includes(phase.name);
  const [look, setLook] = useStored("screenfern-camera", DEFAULT_LOOK, readLook);
  /** Counts deletions, so that the free space is measured again. */
  const [savedChanges, setSavedChanges] = useState(0);
  const [usable, setUsable] = useState(true);
  const [size, setSize] = useState({ width: 1280, height: 720 });

  useEffect(() => {
    detectSupport()
      .then(({ camera, record, storage }) => setUsable(camera && record && storage))
      .catch((error: unknown) => console.error("Could not check what this browser supports", error));
  }, []);

  const heading = useRef<HTMLHeadingElement>(null);
  const view = before ? "start" : phase.name === "review" ? "recordings" : "live";
  useRecordingsAddress({ view, idle, heading, review, reset });

  // A recording closes the camera when it ends, so turn it on again for the next.
  const { state, wanted, turnOn, rest } = cam;
  const closed = state.name === "off" || (state.name === "on" && state.recording);
  const reopen = idle && phase.problem === null && wanted && closed;
  useEffect(() => {
    if (reopen) void turnOn();
  }, [reopen, turnOn]);

  // Never leave the camera on where the person cannot see it.
  const unseen = view === "recordings" && (state.name === "opening" || (state.name === "on" && !state.recording));
  useEffect(() => {
    if (unseen) rest();
  }, [rest, unseen]);

  const start = () =>
    void recorder.start({
      prepare: async (events) => RecordingSession.fromWebcam(await cam.handOver(), events),
      pictureEnded: "webcam-stopped",
    });

  if (phase.name === "review") {
    return <Review recorder={recorder} phase={phase} heading={heading} look={look} onLookChange={setLook} onRecordAgain={start} />;
  }

  const problem = idle ? (phase.problem ?? (state.name === "opening" ? null : state.problem)) : null;
  const shown = state.name === "on" && !(idle && state.recording) ? state.webcam.picture : null;
  return (
    <>
      <div className="mt-6 mb-5 max-md:mt-4 max-md:mb-3 short:my-3">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-fern-border bg-fern-soft px-3 py-1 text-xs font-bold text-fern-deep max-md:hidden short:hidden">
          <span aria-hidden="true" className="size-2 rounded-full bg-fern" />
          100% In-Browser · Camera Stays Private · Saved As You Go
        </p>
        <h1
          ref={heading}
          tabIndex={-1}
          className="headline text-[length:min(4.6vw,62px)] leading-[0.95] tracking-[-0.015em] outline-none max-md:text-[length:min(9.2vw,54px)]"
        >
          Webcam recorder. <br className="md:hidden" />
          See yourself first.
        </h1>
      </div>
      {problem && <Notice>{PROBLEM_TEXT[problem]}</Notice>}
      {!usable ? (
        <Notice>This browser can&apos;t record video. Try the latest Chrome or Firefox.</Notice>
      ) : (
        <div className="on-fern stage-panel grid gap-6 p-5 text-white short:py-4 sm:p-8 short:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <div className="relative">
            <VideoFrame
              size={size}
              className={`bg-ink ${shown && size.height > size.width ? "h-[min(48vh,520px)]" : "aspect-video w-full max-lg:max-h-[45vh] max-sm:max-h-[34vh] lg:max-h-[max(240px,calc(100vh-250px))]"}`}
            >
              {shown && (
                <StreamVideo
                  stream={shown}
                  label="Your camera"
                  className={`size-full object-contain ${facesAway(shown) ? "" : "-scale-x-100"}`}
                  onSize={setSize}
                />
              )}
            </VideoFrame>
            {!shown && <CameraOff opening={state.name === "opening" || phase.name === "choosing"} />}
            {phase.name === "countdown" && (
              <p aria-hidden="true" className="absolute inset-0 grid place-items-center bg-ink/50 text-[120px] leading-none font-bold [font-stretch:70%]">
                {phase.seconds}
              </p>
            )}
          </div>
          <div className="min-w-0">
            {phase.name === "live" || phase.name === "finishing" ? (
              <Live
                session={phase.session}
                paused={phase.name === "live" && phase.paused}
                finishing={phase.name === "finishing"}
                recorder={recorder}
              />
            ) : phase.name === "countdown" ? (
              <>
                <p role="status" className="text-xl font-bold">
                  Recording starts in {phase.seconds}
                </p>
                <button type="button" autoFocus className="button-line mt-4 w-full" onClick={recorder.cancel}>
                  Cancel
                </button>
              </>
            ) : (
              <Ready cam={cam} idle={idle} onStart={start} savedChanges={savedChanges} />
            )}
          </div>
        </div>
      )}
      {before && (
        <>
          <Promises />
          {idle && <SavedHere onOpen={review} onDeleted={() => setSavedChanges((n) => n + 1)} />}
          {about}
        </>
      )}
    </>
  );
}

function CameraOff({ opening }: { opening: boolean }) {
  return (
    <div className="absolute inset-0 grid place-items-center text-white/70">
      <div className="text-center">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto size-16">
          <circle cx="12" cy="8.5" r="4" />
          <path d="M4 21c0-5 3.5-7.5 8-7.5s8 2.5 8 7.5" />
        </svg>
        <p className="mt-2 font-semibold">{opening ? "Turning on your camera" : "Your camera is off"}</p>
      </div>
    </div>
  );
}

const BIG_BUTTON =
  "button-solid button-main flex min-h-[92px] w-full items-center justify-center gap-5 text-[26px] leading-none font-extrabold [font-stretch:80%] disabled:opacity-70";

interface ReadyProps {
  cam: ReturnType<typeof useWebcam>;
  idle: boolean;
  onStart: () => void;
  savedChanges: number;
}

/** Turning the camera on, choosing which, and starting. The main button stays in one place throughout. */
function Ready({ cam, idle, onStart, savedChanges }: ReadyProps) {
  const { state, choice, devices } = cam;
  // A recording that failed leaves behind a camera that is already closed.
  const open = state.name === "on" && !(idle && state.recording) ? state.webcam : null;
  const switching = state.name === "opening" ? state.before : null;
  const on = open ?? switching;

  // The main button changes from one thing to another, or comes back after Cancel, so keep focus on it.
  const button = useRef<HTMLButtonElement>(null);
  const now = !idle || state.name === "opening" ? "busy" : open ? "ready" : "off";
  // Off to begin with is how the page opens, when focus belongs at the top.
  const last = useRef("off");
  useEffect(() => {
    if (now !== "busy" && now !== last.current && document.activeElement === document.body) button.current?.focus();
    last.current = now;
  }, [now]);

  if (!on) {
    return (
      <>
        <button ref={button} type="button" className={BIG_BUTTON} disabled={!idle || state.name === "opening"} onClick={() => void cam.turnOn()}>
          Turn on camera
        </button>
        <p className="mt-4 leading-normal">
          Your browser will ask to use your camera and microphone. Nothing is recorded until you press Start recording.
        </p>
      </>
    );
  }
  return (
    <>
      <button ref={button} type="button" className={BIG_BUTTON} disabled={!idle || !open} onClick={onStart}>
        <span aria-hidden="true" className="size-5 shrink-0 rounded-full bg-record ring-8 ring-record/15" />
        Start recording
      </button>
      <fieldset disabled={!idle} className="mt-4 space-y-3">
        <legend className="sr-only">Camera and microphone</legend>
        {devices.cameras.length > 1 && (
          <Picker
            label="Camera"
            value={(open && open.picture.getVideoTracks()[0]?.getSettings().deviceId) ?? choice.cameraId}
            options={devices.cameras.map((d, i) => ({ value: d.deviceId, label: d.label || `Camera ${i + 1}` }))}
            onChange={(cameraId) => cam.change({ cameraId })}
          />
        )}
        <div>
          <Picker
            label="Microphone"
            value={open ? (open.microphone?.getAudioTracks()[0]?.getSettings().deviceId ?? NO_MICROPHONE) : choice.microphone ? choice.microphoneId : NO_MICROPHONE}
            options={[
              ...devices.microphones.map((d, i) => ({ value: d.deviceId, label: d.label || `Microphone ${i + 1}` })),
              { value: NO_MICROPHONE, label: "No microphone" },
            ]}
            onChange={(id) => cam.change(id === NO_MICROPHONE ? { microphone: false } : { microphone: true, microphoneId: id })}
          />
          {open?.microphone && idle && <MicLevel stream={open.microphone} />}
          {open?.microphoneProblem && (
            <p role="alert" className="mt-2 text-sm leading-normal font-semibold">
              {open.microphoneProblem === "blocked" ? "Your browser is blocking the microphone" : "No microphone was found"}, so your video will have no sound.
            </p>
          )}
        </div>
      </fieldset>
      {!facesAway(on.picture) && <p className="mt-3 text-sm leading-normal">You see yourself as in a mirror. Your video is saved the right way round.</p>}
      <p className="mt-1 text-sm">
        <button type="button" className="button-line min-h-11 px-4 py-1.5 text-[15px]" disabled={!idle} onClick={cam.turnOff}>
          Turn off camera
        </button>
      </p>
      <LowSpace changes={savedChanges} />
    </>
  );
}

const NO_MICROPHONE = "none";

interface PickerProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

function Picker({ label, value, options, onChange }: PickerProps) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select className="mt-1 block min-h-11 w-full rounded-[10px] border-2 border-white bg-fern px-2 text-base font-normal text-white" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

interface LiveProps {
  session: RecordingSession;
  paused: boolean;
  finishing: boolean;
  recorder: ReturnType<typeof useRecorder>;
}

function Live({ session, paused, finishing, recorder }: LiveProps) {
  const { lost, savedBytes, togglePause, stop } = recorder;
  const { seconds, time, micSilent } = useRecordingClock(session, paused, lost.length > 0);
  return (
    <>
      <RecordingControls
        seconds={seconds}
        time={time}
        paused={paused}
        finishing={finishing}
        savedBytes={savedBytes}
        onTogglePause={togglePause}
        onStop={stop}
      />
      {lost.map((source) => (
        <p key={source} role="alert" className="mt-3 font-semibold">
          {LOST_TEXT[source]}
        </p>
      ))}
      {lost.length === 0 && micSilent && seconds > 3 && <p className="mt-3 text-sm font-semibold">Your microphone is on, but nothing has been heard yet.</p>}
      {!session.captured.microphone && <p className="mt-3 text-sm font-semibold">Recording without sound.</p>}
      <p className="mt-3 text-sm leading-normal">Keep this page open and in front while you record.</p>
    </>
  );
}
