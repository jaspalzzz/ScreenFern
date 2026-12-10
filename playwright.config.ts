import { defineConfig } from "@playwright/test";

// Runs in the installed Google Chrome: Playwright's own Chromium has no H.264 or AAC.
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  workers: 2,
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3210",
    channel: "chrome",
    viewport: { width: 1366, height: 640 },
    launchOptions: {
      args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
    },
  },
  webServer: process.env.BASE_URL ? undefined : { command: "npm run dev", url: "http://localhost:3210", reuseExistingServer: true },
});
