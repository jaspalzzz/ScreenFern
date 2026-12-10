import type { NextConfig } from "next";

// Files ending in .lab.tsx are development-only test pages. They are not routes
// in a production build, so they can never reach the live site.
const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Mediabunny's separate modules import each other in a circle, and Turbopack then runs them twice.
  // Its single-file build has no circle.
  turbopack: { resolveAlias: { mediabunny: "./node_modules/mediabunny/dist/bundles/mediabunny.mjs" } },
  pageExtensions: isDev ? ["lab.tsx", "tsx", "ts"] : ["tsx", "ts"],
};

export default nextConfig;
