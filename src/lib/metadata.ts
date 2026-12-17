import { company } from "./house-content";
const origin = import.meta.env["VITE_DEMO_ORIGIN"]?.replace(/\/$/, "");
export function pageHead(path: string, title: string, description: string) {
  const heading = title + " · MAKE Ehituspartner";
  return {
    meta: [
      { title: heading },
      { name: "description", content: description },
      { property: "og:title", content: heading },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "et_EE" },
      ...(origin
        ? [
            { property: "og:url", content: origin + path },
            { property: "og:image", content: origin + company.image },
            { property: "og:image:alt", content: "Maja illustratsioon" },
            { name: "twitter:card", content: "summary_large_image" },
          ]
        : []),
    ],
    links: origin ? [{ rel: "canonical", href: origin + path }] : [],
  };
}
export const schema = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.name,
  description: company.description,
  contactPoint: company.people.map((p) => ({
    "@type": "ContactPoint",
    name: p.name,
    telephone: p.tel,
  })),
  ...(origin ? { url: origin, logo: origin + "/logo.png" } : {}),
});
