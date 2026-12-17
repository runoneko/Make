# MAKE Ehituspartner · Living House V5

Private Estonian demonstration built on TanStack Start, React and Vite. No deployment has been made. The interactive house is a conceptual illustration. Only the nine photographs on the work route show actual projects.

## Run locally

Use Node 24.x with npm. From this directory run

```sh
npm ci
npm run dev
```

For the production server and checks

```sh
npm run build
npm run typecheck
npm test
npm run preview
```

The preview serves the Node build on port 3000 by default. Change HOST and PORT as needed. The generated TanStack route tree is included. Vite updates it when routes change.

To repeat the browser checks, build first and run the following separately from the preview. Playwright starts its own local server on port 3123. Measurement and recording use 3124 sequentially. Install Playwright's system prerequisites if the machine lacks them.

```sh
npx playwright install --with-deps chromium webkit
npm run test:browser
npm run measure
npm run capture
```

Set CAPTURE=1 when running the browser suite to refresh the viewport matrix. All evidence is in [docs](docs/). Start with [the interaction recording](docs/journey/mobile.webm), [verification and performance](docs/VERIFICATION.md), [comparison](docs/COMPARISON.md) and [dependency audit](docs/DEPENDENCIES.md).

## Use the house

On a phone, tap the building or drag horizontally across the image. Swipe left from the house for the terrace and right for construction. The five destinations follow the order of the bottom navigation. A vertical gesture scrolls the document. The image stays visible while reading. Keyboard users can tab through the navigation, markers, mode buttons and service links. Escape leaves the interior. System reduced motion skips camera travel, door rotation and the drawing sweep.

On a wide display, scroll through the opening, overview and mailbox. The header jumps directly to any destination. Choosing Päev, Õhtu or Projekt leaves the URL and camera untouched. The view and the photograph beneath Projekt persist in the current tab when storage is available.

| Address | Purpose |
| --- | --- |
| / | Immediate mobile house or desktop scroll journey |
| /maja | Complete facade |
| /ehitustood?osa=roof | Construction. Also building, facade and foundation |
| /valitood?osa=terrace | Outdoor work. Also paving and exterior-facade |
| /siseviimistlus?osa=details | Interior. Also walls and painting |
| /kontakt | Both telephone links and the existing MAKE contact page |
| /tehtud-tood?project=3 | Manual project explorer, projects 1–9 |

Unrecognized service IDs fall back to the first service of the current route. No submission handler, lead storage, analytics, remote fonts or injected client credentials are used. Calls and external links require a visitor action. No calls were placed and no forms were submitted during verification.

## Private Vercel demonstration

1. Obtain authorization before deployment. Use a separate private Vercel project with no company domains. Configure Deployment Protection for all relevant environments before uploading or sharing any preview. Confirm anonymous access is denied. Robots rules alone provide no access control.
2. Select Node 24.x, npm ci and the project root containing package.json. Use the build command in vercel.json. Leave the output directory override unset. Nitro emits the Build Output API v3 bundle to .vercel/output including an SSR function and static assets. Do not select an SPA rewrite.
3. For an approved stable preview hostname, set VITE_DEMO_ORIGIN to its HTTPS origin without a path. This value is public at build time. Until then, absolute canonical and Open Graph URLs are omitted. Canonicals identify the service category. Query-selected details remain shareable. Robots meta, robots.txt and X-Robots-Tag block discovery and indexing by compliant crawlers. Keep them in place until explicit public launch approval.
4. To check the Vercel package locally without uploading, run `npm run build:vercel` in a POSIX shell. Inspect .vercel/output/config.json and functions/__server.func/.vc-config.json. After an authorized private deployment, verify protection, the response headers on HTML and static files, direct refresh of each route, hydration, Back and the 404 response on the actual protected origin.

The framework adapter is pinned to a Nitro release candidate. Keep the lockfile and retest both build targets before upgrading. No live Vercel routing, domain, account permissions or access protection has been verified.
