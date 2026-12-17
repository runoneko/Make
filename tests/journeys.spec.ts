import { test, expect, type Page } from "@playwright/test";
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
});
const pin = (p: Page, id: string) => p.locator("[data-pin=" + id + "]");
const part = (p: Page, id: string) => p.locator("[data-part=" + id + "]");
const go = (p: Page, id: string) => p.locator("[data-go=" + id + "]").tap();
const mode = (p: Page, id: string) => p.locator("[data-mode=" + id + "]");
const stage = (p: Page) => p.locator(".viewport");
async function ready(page: Page, path = "/") {
  await page.goto(path);
  await expect(stage(page)).toHaveAttribute("data-active", /.+/);
}
async function gesture(p: Page, dx: number, dy: number) {
  const box = (await stage(p).boundingBox())!;
  const x = box.x + box.width * 0.55,
    y = box.y + box.height * 0.7;
  const session =
    p.context().browser()?.browserType().name() === "chromium"
      ? await p.context().newCDPSession(p)
      : null;
  // Playwright WebKit supports native taps but has no touch drag protocol.
  for (let i = 0; i <= 13; i++) {
    const pt = { x: x + (dx * i) / 13, y: y + (dy * i) / 13 };
    if (session)
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [pt],
      });
    else
      await stage(p).dispatchEvent(i ? "pointermove" : "pointerdown", {
        pointerId: 8,
        pointerType: "touch",
        isPrimary: true,
        clientX: pt.x,
        clientY: pt.y,
      });
    await p.waitForTimeout(45);
  }
  if (session) {
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else
    await stage(p).dispatchEvent("pointerup", {
      pointerId: 8,
      pointerType: "touch",
      isPrimary: true,
      clientX: x + dx,
      clientY: y + dy,
    });
}
test.beforeEach(({ page }) => {
  page.on("pageerror", (err) => {
    throw err;
  });
});
test("A · roof, facade, complete house", async ({ page: p }) => {
  await ready(p);
  await pin(p, "roof").tap();
  await expect(part(p, "roof")).toHaveAttribute("data-selected", "true");
  await expect(p.locator(".service h1")).toHaveText("Katus");
  await part(p, "facade").tap();
  await expect(p.locator("[data-blueprint=facade]")).toBeAttached();
  await go(p, "house");
  await expect(pin(p, "terrace")).toBeVisible();
  await expect(p).toHaveURL(/\/maja$/);
});
test("B · slow swipe, terrace, quotation", async ({ page: p }) => {
  await ready(p);
  await gesture(p, -61, 9);
  await expect(p).toHaveURL(/\/valitood$/);
  await expect(p.locator(".service h1")).toHaveText("Terrass ja varjualune");
  await part(p, "paving").tap();
  await part(p, "terrace").tap();
  await p.locator(".action").tap();
  await expect(p.locator('a[href^="tel:"]')).toHaveCount(2);
  await expect(p.locator(".contact .action")).toHaveAttribute(
    "href",
    "https://makeehituspartner.ee/kontakt/",
  );
});
test("C · physical threshold, details, exit", async ({ page: p }) => {
  await ready(p);
  await pin(p, "door").tap();
  await expect(stage(p)).toHaveAttribute("data-crossing", "");
  await expect(p.locator(".opening")).toHaveCSS("visibility", "visible");
  await expect(pin(p, "details")).toBeVisible();
  await pin(p, "details").tap();
  await expect(p.locator(".service h1")).toHaveText("Arhitektuursed detailid");
  await p.locator(".exit").tap();
  await expect(pin(p, "door")).toBeVisible();
  await expect(p.locator(".portal")).toHaveCSS("visibility", "hidden");
});
test("D · evening to interior, drawing back outside, reload", async ({ page: p }) => {
  await ready(p);
  await mode(p, "evening").tap();
  await expect(p.locator(".light-3")).toHaveCSS("opacity", "1");
  await pin(p, "door").tap();
  await expect(pin(p, "painting")).toBeVisible();
  await expect(p.locator(".interior-night")).toHaveCSS("opacity", "1");
  await mode(p, "plan").tap();
  await expect(p.locator(".room .pg.focus").first()).toBeVisible();
  await expect(mode(p, "plan")).toHaveAttribute("aria-pressed", "true");
  await p.locator(".exit").tap();
  await expect(pin(p, "door")).toBeVisible();
  await expect(p.locator(".world .plan-sheet")).toHaveCSS("clip-path", /inset\(0(px|%)?\)/);
  await p.reload();
  await expect(mode(p, "plan")).toHaveAttribute("aria-pressed", "true");
  await expect(p.locator(".experience")).toHaveClass(/lights-on/);
});
test("E · read, keep viewport connected, switch destination", async ({ page: p }) => {
  await ready(p, "/ehitustood");
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(p.locator(".related").last()).toBeInViewport();
  expect(await p.evaluate(() => scrollY)).toBeGreaterThan(80);
  await expect(stage(p)).toBeInViewport();
  await go(p, "exterior");
  await expect(part(p, "terrace")).toBeInViewport();
  await expect(p.locator(".service h1")).toBeInViewport();
});
test("F · direct detail and history restore camera and selected part", async ({ page: p }) => {
  await ready(p, "/ehitustood?osa=roof");
  const camera = await p.locator(".world").evaluate((el) => el.style.transform);
  await part(p, "foundation").tap();
  await expect(p.locator("h1")).toHaveText("Vundament ja betoon");
  await p.goBack();
  await expect(part(p, "roof")).toHaveAttribute("data-selected", "true");
  await expect.poll(() => p.locator(".world").evaluate((el) => el.style.transform)).toBe(camera);
  await expect(p.locator("[data-go=construction]")).toHaveAttribute("data-current", "true");
});
test("G · vertical drag over image preserves route", async ({ page: p, browserName }) => {
  await ready(p, "/ehitustood");
  await gesture(p, 46, -138);
  if (browserName === "chromium") expect(await p.evaluate(() => scrollY)).toBeGreaterThan(50);
  await expect(p).toHaveURL(/\/ehitustood$/);
});
test("H · keyboard and reduced motion", async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await ready(p);
  await p.keyboard.press("Tab");
  await expect(p.locator(".skip")).toBeFocused();
  await pin(p, "door").focus();
  await p.keyboard.press("Enter");
  await expect(p.locator(".portal")).toHaveCSS("visibility", "visible");
  await expect(stage(p)).not.toHaveAttribute("data-crossing", "");
  await mode(p, "plan").focus();
  await p.keyboard.press("Space");
  await expect(mode(p, "plan")).toHaveAttribute("aria-pressed", "true");
  await p.keyboard.press("Escape");
  await expect(pin(p, "door")).toBeVisible();
});
test("interrupt the sweep and reverse entrance before completion", async ({ page: p }) => {
  await ready(p);
  await mode(p, "plan").tap();
  await expect(mode(p, "plan")).toHaveAttribute("aria-pressed", "true");
  await p.waitForTimeout(260);
  await mode(p, "day").tap();
  await pin(p, "door").tap();
  await expect(stage(p)).toHaveAttribute("data-crossing", "");
  await p.waitForTimeout(490);
  await go(p, "house");
  await expect(pin(p, "roof")).toBeVisible();
  await expect(p.locator(".portal")).toHaveCSS("visibility", "hidden");
  await expect(mode(p, "day")).toHaveAttribute("aria-pressed", "true");
});
test("rotate in Projekt and verify a physical facade tap after resize", async ({ page: p }) => {
  await ready(p, "/maja");
  await mode(p, "plan").tap();
  await expect(mode(p, "plan")).toHaveAttribute("aria-pressed", "true");
  await p.setViewportSize({ width: 844, height: 390 });
  await expect.poll(() => stage(p).evaluate((n) => n.clientWidth)).toBeLessThan(500);
  await p.waitForTimeout(300);
  const image = (await p.locator(".world").boundingBox())!;
  const marker = (await pin(p, "door").boundingBox())!;
  expect(marker.x + 22).toBeCloseTo(image.x + (image.width * 741.5) / 1672, 0);
  expect(marker.y + 22).toBeCloseTo(image.y + (image.height * 534.5) / 941, 0);
  await p.touchscreen.tap(
    image.x + (image.width * 135) / 1672,
    image.y + (image.height * 540) / 941,
  );
  await expect(part(p, "facade")).toHaveAttribute("data-selected", "true");
  await expect(mode(p, "plan")).toHaveAttribute("aria-pressed", "true");
  await p.setViewportSize({ width: 390, height: 844 });
  await expect(p.locator(".world .pg.focus")).not.toHaveCount(0);
  await expect(p.locator(".service h1")).toBeInViewport();
});
test("changing service retains reading offset and does not change mode", async ({ page: p }) => {
  await ready(p, "/ehitustood?osa=roof");
  await mode(p, "evening").tap();
  await expect(mode(p, "evening")).toHaveAttribute("aria-pressed", "true");
  await p.evaluate(() => scrollTo(0, 55));
  await part(p, "building").tap();
  await expect(part(p, "building")).toHaveAttribute("data-selected", "true");
  await p.waitForTimeout(600);
  expect(await p.evaluate(() => scrollY)).toBeCloseTo(55, 0);
  await expect(mode(p, "evening")).toHaveAttribute("aria-pressed", "true");
});
