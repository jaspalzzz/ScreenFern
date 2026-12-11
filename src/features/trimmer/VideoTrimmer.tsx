"use client";

import { ClipTool } from "@/features/files/ClipTool";
import { TrimPicture } from "@/features/files/pictures";
import { useFileTools } from "@/features/files/useFileTools";
import { TrimDownload } from "./TrimDownload";

/** Cuts the start and end off a video from the person's own device. */
export function VideoTrimmer() {
  const { mp4 } = useFileTools();
  return (
    <ClipTool
      picture={<TrimPicture />}
      heading={
        <>
          Video trimmer. <br className="md:hidden" />
          Keep the good part.
        </>
      }
      unusable={mp4 ? null : "This browser can't make an MP4. Try the latest Chrome or Firefox."}
    >
      {({ file, trim, onBusy }) => <TrimDownload file={file} trim={trim} onBusy={onBusy} />}
    </ClipTool>
  );
}
