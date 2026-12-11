"use client";

import { useMemo } from "react";
import { isTrimmed, type Trim } from "@/lib/export/trim";
import { DownloadBox } from "@/features/files/DownloadBox";
import type { ExportChoice } from "@/features/recorder/useExport";
import { trimmedName } from "./file-name";

export function TrimDownload({ file, trim, onBusy }: { file: File; trim: Trim; onBusy: (busy: boolean) => void }) {
  const wish = useMemo<ExportChoice>(() => ({ look: null, trim }), [trim]);
  return (
    <DownloadBox
      file={file}
      wish={wish}
      fileName={trimmedName(file.name)}
      noun="MP4"
      button="Download trimmed MP4"
      notYet={isTrimmed(trim) ? null : "First choose where your video should start and end."}
      onBusy={onBusy}
    />
  );
}
