import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
const sizes: Array<[number, number]> = [
  [320, 568],
  [360, 800],
  [375, 812],
  [390, 844],
  [430, 932],
  [844, 390],
  [568, 320],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
];
const capture = !!process.env["CAPTURE"];
for (const [width, height] of sizes) {
  const mobile = width <= 1024;
  test.describe(width + " × " + height, () => {
    test.use({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: 1,
    });
    test("arrival, registered markers, direct architecture input", async ({
      page: p,
      browserName,
    }) => {
      const folder = "docs/screens/" + browserName;
      const save = async (name: string) => {
        if (!capture) return;
        mkdirSync(folder, { recursive: true });
        await p.screenshot({
          path: folder + "/" + width + "x" + height + "-" + name + ".jpg",
          quality: 92,
        });
      };
      p.on("pageerror", (err) => {
        throw err;
      });
      await p.goto("/");
      const scene = p.locator(".viewport");
      await expect(scene).toHaveAttribute("data-active", mobile ? "house" : "hero");
      await p.evaluate(() => document.fonts.ready);
      await save("arrival");
      if (!mobile) {
        await p.locator(".hero .action").click();
        await expect(scene).toHaveAttribute("data-active", "house");
        await save("house");
      }
      expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      for (const target of ["door", "roof", "facade", "terrace", "mailbox"]) {
        const marker = p.locator("[data-pin=" + target + "]");
        await expect(marker).toBeInViewport({ ratio: 0.9 });
        const box = (await marker.boundingBox())!;
        expect(Math.round(box.width)).toBeGreaterThanOrEqual(44);
        expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
        expect(
          await marker.evaluate((node) => {
            const r = node.getBoundingClientRect();
            return node.contains(document.elementFromPoint(r.x + 22, r.y + 22));
          }),
        ).toBe(true);
      }
      for (const id of ["day", "evening", "plan"])
        await expect(p.locator("[data-mode=" + id + "]")).toBeInViewport({ ratio: 0.95 });
      // A point in the terrace screen away from the pin.
      const world = (await p.locator(".world").boundingBox())!;
      const x = world.x + (world.width * 1520) / 1672,
        y = world.y + (world.height * 603) / 941;
      if (mobile) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await expect(p.locator(".service h1")).toHaveText("Terrass ja varjualune");
      await p.waitForTimeout(650);
      await save("terrace");
      expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await p.goBack();
      await expect(scene).toHaveAttribute("data-active", "house");
      await expect(p.locator("[data-pin=door]")).toBeInViewport();
    });
  });
}
test("desktop trackpad-like native scroll, resize, mailbox, history", async ({ page: p }) => {
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto("/");
  const stage = p.locator(".viewport");
  await expect(stage).toHaveAttribute("data-active", "hero");
  await p.mouse.move(380, 540);
  await p.mouse.wheel(0, 120);
  await expect.poll(() => p.evaluate(() => scrollY)).toBeGreaterThan(10);
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(stage).toHaveAttribute("data-active", "contact");
  await expect(p.locator(".people")).toBeInViewport();
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.evaluate(() => scrollTo(0, (document.getElementById("maja") as HTMLElement).offsetTop));
  await expect(stage).toHaveAttribute("data-active", "house");
  await p.locator("[data-pin=mailbox]").click();
  await expect(p).toHaveURL(/\/kontakt$/);
  await p.goBack();
  await expect(stage).toHaveAttribute("data-active", "house");
  await expect(p.locator("[data-pin=mailbox]")).toBeInViewport();
});
test("SSR status, metadata and local photographs", async ({ request, page: p }) => {
  for (const path of [
    "/",
    "/maja",
    "/ehitustood?osa=roof",
    "/valitood",
    "/siseviimistlus",
    "/kontakt",
    "/tehtud-tood",
  ]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
    const html = await response.text();
    expect(html).toContain("application/ld+json");
    expect(html).toContain("og:title");
    expect(html).toContain('lang="et"');
    expect(html).toContain("noindex");
    expect(html).toContain("<h1");
    if (path.includes("roof")) expect(html).toContain("<h1>Katus</h1>");
  }
  expect((await request.get("/missing")).status()).toBe(404);
  await p.goto("/tehtud-tood?project=9");
  await p.getByLabel("Järgmine projekt").click();
  await expect(p.locator("figure img")).toHaveAttribute("src", "/projects/1.webp");
  await expect
    .poll(() => p.locator("figure img").evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
});
