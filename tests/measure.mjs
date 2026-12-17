import { chromium } from "playwright";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { serve } from "./serve.mjs";
const assets = ".output/public/assets/";
const sizes = readdirSync(assets).map((name) => {
  const file = readFileSync(assets + name);
  return { name, bytes: file.length, gzip: gzipSync(file).length };
});
const report = { sizes, runs: [] };
await serve(async (url) => {
  const browser = await chromium.launch();
  report.chromium = browser.version();
  try {
    for (const [width, height, rate] of [
      [390, 844, 1],
      [1440, 900, 1],
      [390, 844, 4],
    ]) {
      const mobile = width < 500;
      const p = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: mobile ? 2 : 1,
        isMobile: mobile,
        hasTouch: mobile,
      });
      const cdp = await p.context().newCDPSession(p);
      await cdp.send("Performance.enable");
      await cdp.send("Emulation.setCPUThrottlingRate", { rate });
      const metrics = async () =>
        Object.fromEntries(
          (await cdp.send("Performance.getMetrics")).metrics.map(({ name, value }) => [
            name,
            value,
          ]),
        );
      const delta = (old, m) => ({
        taskMs: +((m.TaskDuration - old.TaskDuration) * 1000).toFixed(2),
        scriptMs: +((m.ScriptDuration - old.ScriptDuration) * 1000).toFixed(2),
        layoutMs: +((m.LayoutDuration - old.LayoutDuration) * 1000).toFixed(2),
        styleMs: +((m.RecalcStyleDuration - old.RecalcStyleDuration) * 1000).toFixed(2),
        layouts: m.LayoutCount - old.LayoutCount,
        recalculations: m.RecalcStyleCount - old.RecalcStyleCount,
        heapMiB: +(m.JSHeapUsedSize / 1048576).toFixed(2),
      });
      await p.addInitScript(() => {
        window.vitals = { lcp: 0, cls: 0, longTasks: [] };
        for (const type of ["largest-contentful-paint", "layout-shift", "longtask"])
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
              if (type === "largest-contentful-paint") window.vitals.lcp = e.startTime;
              if (type === "layout-shift" && !e.hadRecentInput) window.vitals.cls += e.value;
              if (type === "longtask") window.vitals.longTasks.push(e.duration);
            }
          }).observe({ type, buffered: true });
      });
      const begin = await metrics();
      await p.goto(url);
      await p.waitForSelector(".viewport[data-active]");
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(1200);
      const load = await p.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0];
        return {
          ...window.vitals,
          ttfb: nav.responseStart,
          loadEvent: nav.loadEventEnd,
          fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
          resources: [nav, ...performance.getEntriesByType("resource")]
            .filter((e) => e.name.startsWith("http"))
            .map((e) => ({
              path: new URL(e.name).pathname,
              bytes: e.encodedBodySize,
              finishMs: Math.round(e.responseEnd),
            })),
        };
      });
      const loaded = await metrics();
      if (!mobile) {
        await p.locator(".hero .action").click();
        await p.waitForTimeout(650);
      }
      const pre = await metrics();
      const frames = await p.evaluate(async () => {
        const dt = [];
        let start = 0,
          prev = 0;
        await new Promise((resolve) => {
          function tick(t) {
            if (!start) {
              start = t;
              document.querySelector("[data-pin=door]").click();
            } else dt.push(t - prev);
            prev = t;
            if (t - start < 1440) requestAnimationFrame(tick);
            else resolve();
          }
          requestAnimationFrame(tick);
        });
        dt.sort((a, b) => a - b);
        return {
          count: dt.length,
          median: dt[Math.floor(dt.length * 0.5)],
          p95: dt[Math.floor(dt.length * 0.95)],
          max: dt.at(-1),
          over33ms: dt.filter((x) => x > 33.4).length,
        };
      });
      const after = await metrics();
      await p.locator("[data-mode=evening]").click();
      await p.waitForTimeout(2150);
      await p.locator("[data-mode=plan]").click();
      await p.waitForTimeout(2300);
      const settled = await metrics();
      await p.waitForTimeout(2500);
      const idle = await metrics();
      const result = {
        width,
        height,
        rate,
        load,
        initial: delta(begin, loaded),
        door: delta(pre, after),
        frames,
        idle2500ms: delta(settled, idle),
        activeAnimations: await p.evaluate(
          () => document.getAnimations().filter((a) => a.playState === "running").length,
        ),
      };
      report.runs.push(result);
      console.log(
        JSON.stringify({
          ...result,
          load: { ...load, resources: load.resources.reduce((n, r) => n + r.bytes, 0) },
        }),
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
});
writeFileSync("docs/measurements.json", JSON.stringify(report, null, 2));
