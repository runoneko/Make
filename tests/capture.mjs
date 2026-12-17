import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { serve } from "./serve.mjs";
const folder = "docs/journey";
mkdirSync(folder, { recursive: true });
await serve(async (url) => {
  const browser = await chromium.launch();
  try {
    for (const mobile of [true, false]) {
      const size = mobile ? { width: 390, height: 844 } : { width: 1672, height: 1017 };
      const context = await browser.newContext({
        viewport: size,
        deviceScaleFactor: mobile ? 2 : 1,
        isMobile: mobile,
        hasTouch: mobile,
        ...(mobile ? { recordVideo: { dir: "test-results/recording", size } } : {}),
      });
      const page = await context.newPage();
      const shot = async (name, delay = 1400) => {
        await page.waitForTimeout(delay);
        await page.screenshot({
          path: folder + "/" + (mobile ? "mobile-" : "desktop-") + name + ".jpg",
          quality: 94,
        });
      };
      const tap = (selector) =>
        mobile ? page.locator(selector).tap() : page.locator(selector).click();
      const video = page.video();
      await page.goto(url + (mobile ? "/" : "/maja"));
      await shot("01-house", 900);
      await tap("[data-mode=evening]");
      await shot("02-evening", 2050);
      await tap("[data-pin=door]");
      await shot("03-opening", 660);
      await shot("04-interior", 1300);
      await tap("[data-part=details]");
      await shot("05-details");
      await tap("[data-mode=plan]");
      await shot("06-interior-plan", 1500);
      await tap(".exit");
      await shot("07-outside-plan");
      await tap("[data-pin=roof]");
      await shot("08-roof-plan");
      await tap("[data-mode=day]");
      await shot("09-roof");
      await tap("[data-part=facade]");
      await shot("10-facade");
      await tap("[data-go=house]");
      await page.waitForTimeout(1000);
      await tap("[data-pin=mailbox]");
      await shot("11-contact");
      await tap("[data-go=house]");
      await page.waitForTimeout(1400);
      await page.goto(url + "/tehtud-tood?project=3");
      await shot("12-work", 900);
      await context.close();
      if (video) await video.saveAs(folder + "/mobile.webm");
    }
  } finally {
    await browser.close();
  }
});
