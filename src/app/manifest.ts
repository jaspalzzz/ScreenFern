import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ScreenFern — Free Browser Screen Recorder & Video Tools",
    short_name: "ScreenFern",
    description:
      "Record your screen, voice and camera in your browser, then trim, compress, convert WebM to MP4, or make GIFs with no uploads and no watermark.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf8",
    theme_color: "#1f7a4d",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
