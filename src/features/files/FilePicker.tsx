"use client";

import { useEffect, useRef, useState, type DragEvent as ReactDragEvent } from "react";

const hasFiles = (event: DragEvent | ReactDragEvent) => event.dataTransfer?.types.includes("Files") ?? false;

/** Takes videos dropped anywhere on the page. Without this, a near miss would leave the page to play it. */
export function useDroppedFiles(onFiles: (files: File[]) => void, locked: boolean): boolean {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const onDragOver = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = locked ? "none" : "copy";
      setOver(!locked);
    };
    const onDragLeave = (event: DragEvent) => {
      if (event.relatedTarget === null) setOver(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setOver(false);
      const files = [...(event.dataTransfer?.files ?? [])];
      if (files.length > 0 && !locked) onFiles(files);
    };
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [locked, onFiles]);
  return over;
}

interface ChooseButtonProps {
  className: string;
  disabled?: boolean;
  /** What the hidden file box is called. */
  label: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  children: string;
}

export function ChooseButton({ className, disabled, label, accept, multiple, onFiles, children }: ChooseButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        aria-label={label}
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          // Cleared, so that choosing the same file again still counts.
          event.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
      <button type="button" className={className} disabled={disabled} onClick={() => input.current?.click()}>
        {children}
      </button>
    </>
  );
}

/** The big green box that a file tool starts with. `over` is whether a file is being held above the page. */
export function FileDrop({ over, hint, ...button }: Omit<ChooseButtonProps, "className"> & { over: boolean; hint: string }) {
  return (
    <div className={`on-fern bg-fern p-5 text-white sm:p-8 ${over ? "opacity-80" : ""}`}>
      <div className="grid min-h-[min(34vh,320px)] place-items-center border-2 border-dashed border-white p-5 text-center">
        <div className="w-full max-w-sm">
          <ChooseButton className="button-solid min-h-[80px] w-full bg-white text-[26px] leading-none font-extrabold [font-stretch:80%] text-ink" {...button} />
          <p className="mt-4 leading-normal">
            {over ? (
              "Let go to open"
            ) : (
              <>
                <span className="max-lg:hidden">{hint} </span>
                {button.multiple ? "They open here and aren't uploaded." : "It opens here and isn't uploaded."}
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
