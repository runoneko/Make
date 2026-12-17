import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { HouseExperience } from "@/components/house/HouseExperience";
import { schema } from "@/lib/metadata";
import css from "../styles.css?url";
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { title: "MAKE Ehituspartner" },
    ],
    links: [
      { rel: "stylesheet", href: css },
      { rel: "icon", href: "/favicon.svg" },
    ],
    scripts: [{ type: "application/ld+json", children: schema }],
  }),
  shellComponent: ({ children }) => (
    <html lang="et">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  ),
  component: () => (
    <HouseExperience>
      <Outlet />
    </HouseExperience>
  ),
  notFoundComponent: () => (
    <main className="error">
      <h1>404 · Lehte ei leitud</h1>
      <a href="/">Tagasi avalehele</a>
    </main>
  ),
  errorComponent: () => (
    <main className="error">
      <h1>Lehte ei saanud avada.</h1>
      <a href="/">Laadi avaleht uuesti</a>
    </main>
  ),
});
