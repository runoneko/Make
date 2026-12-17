# Verification report

## Final checks

Run locally on Linux with Node 24.22.3 and npm 11.19.1. No browser or performance evidence in this directory comes from the earlier archives.

| Check | Result |
| --- | --- |
| npm ci | 151 packages installed from lockfile |
| npm run typecheck | Exit 0, including browser test TypeScript |
| npm test | 14 passed in 2 files, 470 ms |
| npm run build | Exit 0. Client 493 ms, SSR 198 ms, Node output 315 ms as reported by Vite |
| npm run build:vercel | Exit 0. Verified v3 manifest, header rules, static output and Node 24 SSR function |
| npm run test:browser with CAPTURE=1 | 52 passed, 0 failed, 0 skipped in 1.3 minutes. 26 per engine |
| npm audit | 0 known vulnerabilities reported |
| npm run measure and npm run capture | Exit 0. See measurements.json and journey/ |

An additional build used a reserved .invalid hostname to verify origin substitution. It is absent from the source configuration. Direct GET checks covered all seven routes, server-rendered roof detail, Estonian markup, metadata, structured data, noindex headers and unknown-path 404. No live preview was published.

## Browser coverage

Playwright 1.66.0 on headless Chromium 160.0.8195.19 and WebKit 27.2. The WebKit runtime used locally unpacked Debian shared libraries because the host lacked the system packages. The Linux WebKit port differs from iOS Safari. There were no physical iPhones, Android handsets, Intel MacBooks or real trackpads attached. Accessibility checks included browser keyboard interactions, focus, reduced motion and target measurements. There was no physical screen reader or formal WCAG conformance audit.

Both engines ran each size in [screens](screens/). Phones and tablets used mobile browser contexts and touch input. The matrix checked all five facade marker centers and 44 CSS px target boxes to nearest pixel, mode access, overflow, a physical terrace coordinate away from the marker, and Back. Screens include arrival, terrace and the desktop house chapter. Separate journey captures use a 390 × 844 phone at 2× and a 1672 × 1017 desktop whose visible image has the native 1672 × 941 dimensions.

| Group | CSS viewport sizes |
| --- | --- |
| Portrait phone | 320 × 568, 360 × 800, 375 × 812, 390 × 844, 430 × 932 |
| Landscape phone | 568 × 320, 844 × 390 |
| Tablet | 768 × 1024, 1024 × 768 |
| Desktop | 1280 × 800, 1440 × 900, 1920 × 1080, 2560 × 1080 |

| Test | Verified behavior in both engines |
| --- | --- |
| A | Roof marker → roofing → facade → house |
| B | 61 px deliberate swipe → outdoor work → paving → terrace → quotation contact and both telephone links |
| C | Door visibly opens → interior → details → exit and closed portal |
| D | Independent evening lights → lit room → interior Projekt → exterior Projekt → session restoration |
| E | Read to the end of building content with the image visible → another destination |
| F | Direct roof URL → concrete service → Back with matching transform and restored selection |
| G | Near-vertical drag over the artwork preserves route. Chromium also asserted actual native scroll displacement |
| H | Keyboard skip link, Enter, Space and Escape with reduced motion |
| Additional | Interrupt sweep and door, resize during Projekt then tap the facade geometry, retain service offset and mode, native wheel progression, rapid scroll, resize, mailbox history, SSR and project navigation |

Chromium's drag tests used DevTools touch input. WebKit exercised native emulated taps and synthetic touch pointer sequences for drags because Playwright exposes no equivalent WebKit drag protocol. OS gesture arbitration and movable browser chrome still need device checks.

Visual review led to centering the headline clear of foliage, preserving the chimney on ultrawide displays, moving the phone exit away from wall markers, softening sill edges and retaining upper reflections. The desktop history test exposed a restored scroll position paired with the opening camera. Observing the persistent content element fixed late chapter measurement. Early target assertions compared fractional transforms like 43.99998 against 44. The final test rounds to the nearest CSS pixel and independently hit-tests each center.

[Watch the 22.4-second mobile journey](journey/mobile.webm). The VP9 WebM includes evening, the doorway, interior selection, Projekt, exit, roofing, day, facade, mailbox and project photography. Also see [mobile arrival](journey/mobile-01-house.jpg), [threshold](journey/mobile-03-opening.jpg), [interior drawing](journey/mobile-06-interior-plan.jpg), [desktop evening](journey/desktop-02-evening.jpg) and [facade drawing](journey/desktop-07-outside-plan.jpg).

## Performance measurements

One run per configuration with a fresh Chromium context, warm local Node server and no WAN delay. DevTools and PerformanceObserver recorded resource, rendering and task data. Each initial sample includes 1.2 s after fonts are ready. Doorway samples use requestAnimationFrame over roughly 1.44 s starting with a programmatic door activation. The idle sample follows evening and drawing transitions. Headless rendering, cache state and shared CPU contention affect timings. Do not extrapolate these figures to real mobile network loads or GPU presentation rates.

| Metric | Phone 390 × 844, DPR 2 | Desktop 1440 × 900, DPR 1 | Phone with 4× CPU slowdown |
| --- | ---: | ---: | ---: |
| Initial encoded body bytes, 10 resources | 636,408 | 974,144 | 636,408 |
| First byte, ms | 18.3 | 9.8 | 9.9 |
| First contentful paint, ms | 136 | 136 | 180 |
| Largest contentful paint, ms | 136 | 136 | 180 |
| Load event, ms | 131 | 89.5 | 271.1 |
| Cumulative layout shift | 0 | 0.0075 | 0 |
| Initial long tasks | 0 | 0 | 1 at 86 ms |
| Initial task / script time, ms | 152.32 / 51.27 | 142 / 49.30 | 555.31 / 217.53 |
| Initial layouts / style recalculations | 6 / 5 | 3 / 5 | 5 / 5 |
| Door layouts / style recalculations | 5 / 71 | 8 / 125 | 6 / 68 |
| Door layout / style time, ms | 4.47 / 30.65 | 3.20 / 27.87 | 10.03 / 110.90 |
| Median / p95 frame interval, ms | 16.7 / 33.3 | 16.7 / 33.2 | 16.7 / 33.3 |
| Longest frame interval, ms | 66.7 | 50.1 | 150 |
| Frames above 33.4 ms | 3 of 78 | 2 of 81 | 3 of 72 |
| JS heap on arrival / at rest, MiB | 4.45 / 5.54 | 4.25 / 6.10 | 4.46 / 5.31 |
| Browser task time in 2.5 s idle, ms | 1.95 | 1.87 | 8.49 |

The idle samples had zero script time, running animations, layouts and style recalculations. Heap numbers exclude decoded images, GPU surfaces and browser process memory. Occasional long frames remain, particularly the 150 ms outlier under CPU slowdown. Test first entry on a mid-range physical handset before approving public performance. No steady 60 FPS guarantee is implied.

Initial route JavaScript totaled 391,061 raw bytes or 127,770 bytes when gzipped per file with Node zlib. CSS was 17,403 raw bytes and 5,133 gzip bytes. Local fonts added 49,576 bytes. The browser chose the 118,302-byte small exterior on the 2× phone and the full source on desktop. Initial requests excluded interior, lighting, drawing and portfolio assets. Local body totals use the actual uncompressed Node responses, not a projected CDN transfer. See [measurements.json](measurements.json) for individual timings, byte counts, main thread metrics and frame samples.
