import { expect, test } from "@playwright/test";

const TOOLS = ["/", "/webcam-recorder/", "/video-trimmer/", "/video-compressor/", "/webm-to-mp4/", "/video-to-gif/"];
const READING = [
  "/record-zoom-teams-meeting/",
  "/record-tutorial-with-face/",
  "/screen-recording-no-sound/",
  "/how-it-works/",
  "/about/",
  "/contact/",
  "/privacy/",
  "/terms/",
  "/disclaimer/",
  "/editorial-policy/",
];
const ALL = [...TOOLS, ...READING];

test("the footer leads to every page, and every link and picture on them works", async ({ page, request }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string | null>();
  for (const path of ALL) {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    titles.add(await page.title());
    descriptions.add(await page.locator('meta[name="description"]').getAttribute("content"));
    const links = await page.locator("a[href]").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
    for (const href of new Set(links)) {
      if (href.startsWith("/")) expect(ALL, `${path} links to ${href}`).toContain(href);
      else expect(href, path).toMatch(/^(https:\/\/|mailto:|#|blob:)/);
    }
    const footer = await page.locator("footer a").evaluateAll((all) => all.map((a) => a.getAttribute("href")));
    expect(footer.sort()).toEqual([...ALL].sort());
    const pictures = await page.locator("main figure img").evaluateAll((all) => all.map((i) => i.getAttribute("src")!));
    for (const src of pictures) expect((await request.get(src)).ok(), src).toBe(true);
  }
  expect(titles.size).toBe(ALL.length);
  expect(descriptions.size).toBe(ALL.length);
});

for (const width of [360, 768, 1366]) {
  test(`nothing spills over the side at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    for (const path of ALL) {
      await page.goto(path);
      const spill = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(spill, path).toBeLessThanOrEqual(0);
      // A table squeezed until its words break apart would not spill, but could not be read.
      const narrow = await page.locator("main table td").evaluateAll((all) => all.filter((c) => c.clientWidth < 60).length);
      expect(narrow, path).toBe(0);
    }
  });
}

test("a page that does not exist says so", async ({ request }) => {
  expect((await request.get("/no-such-page/")).status()).toBe(404);
});

test("what a file tool left behind is gone once a page opens later", async ({ page }) => {
  // On the same site, but not one of its pages.
  await page.goto("/icon.svg");
  const count = () =>
    page.evaluate(async () => {
      const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("scratch", { create: true });
      return (await Array.fromAsync(dir.keys())).length;
    });
  await page.evaluate(async () => {
    const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("scratch", { create: true });
    await dir.getFileHandle("left.mp4", { create: true });
  });
  expect(await count()).toBe(1);
  // It may still be downloading, so it is spared at first.
  await page.goto("/contact/");
  await page.waitForTimeout(1500);
  expect(await count()).toBe(1);
  await page.clock.install({ time: Date.now() + 11 * 60_000 });
  await page.goto("/about/");
  await expect.poll(count).toBe(0);
});

test("the demo video is fetched only when someone asks to watch it", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => request.url().endsWith(".mp4") && asked.push(request.url()));
  await page.goto("/");
  await page.getByRole("button", { name: /^Play 37/ }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await page.getByRole("button", { name: /^Play 37/ }).click();
  const video = page.getByLabel("ScreenFern from start to finish");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.2);
  await expect(video).toBeFocused();
});
