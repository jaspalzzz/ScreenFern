"use client";

import { useState } from "react";
import { ClipTool } from "@/features/files/ClipTool";
import { LoopPicture } from "@/features/files/pictures";
import { useFileTools } from "@/features/files/useFileTools";
import { GifPanel, GifSettings, type GifChoices } from "./GifPanel";
import { firstPart } from "./settings";

/** Turns part of a video into a GIF. */
export function GifMaker() {
  const [choices, setChoices] = useState<GifChoices>({ size: "medium", speed: "normal" });
  const { gif } = useFileTools();
  return (
    <ClipTool
      picture={<LoopPicture />}
      heading={
        <>
          Video to GIF. <br className="md:hidden" />
          Pick the best bit.
        </>
      }
      unusable={gif ? null : "This browser can't make a GIF. Try the latest Chrome or Firefox."}
      firstTrim={firstPart}
      settings={(locked) => <GifSettings choices={choices} locked={locked} onChange={setChoices} />}
    >
      {(clip) => <GifPanel {...clip} choices={choices} />}
    </ClipTool>
  );
}
