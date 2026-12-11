"use client";

import { ClipTool } from "@/features/files/ClipTool";
import { CompressPicture } from "@/features/files/pictures";
import { useFileTools } from "@/features/files/useFileTools";
import { CompressPanel } from "./CompressPanel";

/** Makes a video fit a size. */
export function Compressor() {
  const { mp4 } = useFileTools();
  return (
    <ClipTool
      picture={<CompressPicture />}
      heading={
        <>
          Video compressor. <br className="md:hidden" />
          Pick the size in MB.
        </>
      }
      unusable={mp4 ? null : "This browser can't make an MP4. Try the latest Chrome or Firefox."}
    >
      {(clip) => <CompressPanel {...clip} />}
    </ClipTool>
  );
}
