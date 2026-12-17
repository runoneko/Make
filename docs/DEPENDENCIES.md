# Dependency audit

Direct declarations counted from each manifest. The two original manifests were identical. The libraries referenced only by discarded template components were also removed.

| Version | Runtime | Development | Total |
| --- | ---: | ---: | ---: |
| V3 | 54 | 21 | 75 |
| V4 | 54 | 21 | 75 |
| V5 | 7 | 10 | 17 |

There are 58 fewer direct declarations. See package-lock.json for the resolved tree. npm ci installed 151 packages on the test host. The registry audit reported zero known advisories for this lockfile. This is a point-in-time registry result.

## Removal rationale

- The house used raw CSS and custom SVG throughout. Removed 46 template UI files and the 26 direct Radix declarations. The sole house dialog was a disabled form. The contact route now offers the supplied phone links and direct handoff to MAKE.
- No active query hooks or remote loader cache required React Query. Removed the provider and router context. No active schema, form, carousel, calendar, chart, drawer, panel, toast, command palette, OTP, animation utility or Tailwind component consumers remain.
- Replaced the Lovable configuration wrapper, error telemetry and alias plugin with explicit Vite configuration and Estonian boundaries. Start supplies the router build integration internally. Removed legacy Bun tooling and overrides. One npm lockfile is authoritative.
- React and React DOM render and hydrate the page. Start and Router provide server rendering, file routes, links and history. Lucide supplies named SVG icons. Both Fontsource packages supply local WOFF2 files.
- Development tools cover the Vite compiler, React plugin, Nitro output presets, TypeScript, ambient types, formatting, Vitest and Playwright. Browser checks replaced the simulated DOM setup. Old lint plugins and the old lint command are absent. TypeScript checks unused declarations. No standalone ESLint run is claimed.

## Complete manifest reconciliation

| Package | V3 and V4 | V5 |
| --- | --- | --- |
| `@eslint/js` | ^9.32.0 development | — |
| `@fontsource-variable/archivo` | ^5.3.1 runtime | 5.3.1 runtime |
| `@fontsource/ibm-plex-mono` | ^5.3.2 runtime | 5.3.2 runtime |
| `@hookform/resolvers` | ^5.2.2 runtime | — |
| `@lovable.dev/vite-tanstack-config` | 2.28.0 development | — |
| `@playwright/test` | — | 1.66.0 development |
| `@radix-ui/react-accordion` | ^1.2.12 runtime | — |
| `@radix-ui/react-alert-dialog` | ^1.1.15 runtime | — |
| `@radix-ui/react-aspect-ratio` | ^1.1.8 runtime | — |
| `@radix-ui/react-avatar` | ^1.1.11 runtime | — |
| `@radix-ui/react-checkbox` | ^1.3.3 runtime | — |
| `@radix-ui/react-collapsible` | ^1.1.12 runtime | — |
| `@radix-ui/react-context-menu` | ^2.2.16 runtime | — |
| `@radix-ui/react-dialog` | ^1.1.15 runtime | — |
| `@radix-ui/react-dropdown-menu` | ^2.1.16 runtime | — |
| `@radix-ui/react-hover-card` | ^1.1.15 runtime | — |
| `@radix-ui/react-label` | ^2.1.8 runtime | — |
| `@radix-ui/react-menubar` | ^1.1.16 runtime | — |
| `@radix-ui/react-navigation-menu` | ^1.2.14 runtime | — |
| `@radix-ui/react-popover` | ^1.1.15 runtime | — |
| `@radix-ui/react-progress` | ^1.1.8 runtime | — |
| `@radix-ui/react-radio-group` | ^1.3.8 runtime | — |
| `@radix-ui/react-scroll-area` | ^1.2.10 runtime | — |
| `@radix-ui/react-select` | ^2.2.6 runtime | — |
| `@radix-ui/react-separator` | ^1.1.8 runtime | — |
| `@radix-ui/react-slider` | ^1.3.6 runtime | — |
| `@radix-ui/react-slot` | ^1.2.4 runtime | — |
| `@radix-ui/react-switch` | ^1.2.6 runtime | — |
| `@radix-ui/react-tabs` | ^1.1.13 runtime | — |
| `@radix-ui/react-toggle` | ^1.1.10 runtime | — |
| `@radix-ui/react-toggle-group` | ^1.1.11 runtime | — |
| `@radix-ui/react-tooltip` | ^1.2.8 runtime | — |
| `@tailwindcss/vite` | ^4.3.5 runtime | — |
| `@tanstack/react-query` | ^5.101.1 runtime | — |
| `@tanstack/react-router` | 1.170.42 runtime | 1.171.0 runtime |
| `@tanstack/react-start` | 1.168.61 runtime | 1.170.1 runtime |
| `@tanstack/router-plugin` | 1.168.43 runtime | — |
| `@testing-library/jest-dom` | ^6.6.0 development | — |
| `@testing-library/react` | ^16.0.0 development | — |
| `@types/node` | ^22.16.5 development | 24.19.5 development |
| `@types/react` | ^19.2.0 development | 19.3.4 development |
| `@types/react-dom` | ^19.2.0 development | 19.3.0 development |
| `@vitejs/plugin-react` | ^5.2.0 development | 6.3.1 development |
| `class-variance-authority` | ^0.7.1 runtime | — |
| `clsx` | ^2.1.1 runtime | — |
| `cmdk` | ^1.1.1 runtime | — |
| `date-fns` | ^4.1.0 runtime | — |
| `embla-carousel-react` | ^8.6.0 runtime | — |
| `eslint` | ^9.32.0 development | — |
| `eslint-config-prettier` | ^10.1.1 development | — |
| `eslint-plugin-prettier` | ^5.2.6 development | — |
| `eslint-plugin-react-hooks` | ^5.2.0 development | — |
| `eslint-plugin-react-refresh` | ^0.4.20 development | — |
| `globals` | ^15.15.0 development | — |
| `input-otp` | ^1.4.2 runtime | — |
| `jsdom` | ^20.0.3 development | — |
| `lucide-react` | ^0.575.0 runtime | 0.575.0 runtime |
| `nitro` | 3.0.260603-beta development | 3.0.261211-rc development |
| `prettier` | ^3.7.3 development | 3.10.3 development |
| `react` | ^19.2.0 runtime | 19.3.1 runtime |
| `react-day-picker` | ^9.14.0 runtime | — |
| `react-dom` | ^19.2.0 runtime | 19.3.1 runtime |
| `react-hook-form` | ^7.71.2 runtime | — |
| `react-resizable-panels` | ^4.6.5 runtime | — |
| `recharts` | ^2.15.4 runtime | — |
| `sonner` | ^2.0.7 runtime | — |
| `tailwind-merge` | ^3.5.0 runtime | — |
| `tailwindcss` | ^4.3.5 runtime | — |
| `tw-animate-css` | ^1.3.4 runtime | — |
| `typescript` | ^5.8.3 development | 5.9.3 development |
| `typescript-eslint` | ^8.73.0 development | — |
| `vaul` | ^1.1.2 runtime | — |
| `vite` | 8.1.7 development | 8.4.4 development |
| `vite-tsconfig-paths` | ^6.0.2 runtime | — |
| `vitest` | ^4.1.12 development | 4.1.12 development |
| `zod` | ^4.6.7 runtime | — |
