import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { projects } from "@/lib/house-content";
import { pageHead } from "@/lib/metadata";
import { useState } from "react";
export const Route = createFileRoute("/tehtud-tood")({
  validateSearch: (s: Record<string, unknown>): { project?: number } =>
    typeof s["project"] === "number" &&
    Number.isInteger(s["project"]) &&
    s["project"] >= 1 &&
    s["project"] <= projects.length
      ? { project: s["project"] }
      : {},
  head: () =>
    pageHead(
      "/tehtud-tood",
      "Tehtud tööd",
      "Valik MAKE Ehituspartneri ehitus- ja renoveerimisprojekte.",
    ),
  component: Projects,
});
function Projects() {
  const { project = 1 } = Route.useSearch();
  const item = projects[project - 1]!;
  const [missing, setMissing] = useState<number>();
  return (
    <article className="portfolio">
      <div>
        <p className="kicker">MAKE Ehituspartner</p>
        <h1>Tehtud tööd.</h1>
        <Link className="textlink" to="/maja">
          <ArrowLeft size={17} />
          Tagasi maja juurde
        </Link>
      </div>
      <figure>
        {missing !== project ? (
          <img
            key={project}
            src={"/projects/" + project + ".webp"}
            alt={item.title}
            onError={() => setMissing(project)}
          />
        ) : (
          <p>Foto pole saadaval. Ava projekti algne leht.</p>
        )}
        <figcaption>
          <a href={item.url} target="_blank" rel="noreferrer">
            {item.title}
            <ArrowUpRight size={19} />
          </a>
          <Link
            aria-label="Eelmine projekt"
            to="/tehtud-tood"
            search={{ project: project === 1 ? projects.length : project - 1 }}
            resetScroll={false}
          >
            <ArrowLeft />
          </Link>
          {item.number} / 09
          <Link
            aria-label="Järgmine projekt"
            to="/tehtud-tood"
            search={{ project: (project % projects.length) + 1 }}
            resetScroll={false}
          >
            <ArrowRight />
          </Link>
        </figcaption>
      </figure>
      <nav aria-label="Projektid">
        {projects.map((p, i) => (
          <Link
            className="related"
            key={p.url}
            to="/tehtud-tood"
            search={{ project: i + 1 }}
            data-selected={i === project - 1}
          >
            {p.number}　{p.title}
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </nav>
    </article>
  );
}
