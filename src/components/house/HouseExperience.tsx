import { useLocation, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  TreePine,
  House,
  DoorOpen,
  Mail,
  Hammer,
  Sun,
  Moon,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import { sceneFromPath, destinations, order, type SceneId } from "@/lib/house-world";
import { company, sceneFeatures } from "@/lib/house-content";
import { lightsOn, viewLabels } from "@/lib/house-modes";
import { Viewport } from "./Viewport";
import { useView } from "./useView";

const icons = {
  construction: Hammer,
  house: House,
  exterior: TreePine,
  interior: DoorOpen,
  contact: Mail,
};
const modes = { day: Sun, evening: Moon, plan: Layers };
const short = {
  construction: "Ehitus",
  house: "Maja",
  exterior: "Välitööd",
  interior: "Sisetööd",
  contact: "Kontakt",
};
export function useDestination() {
  const { pathname, search } = useLocation();
  const scene = sceneFromPath(pathname);
  const ids = scene && sceneFeatures[scene];
  const feature =
    ids?.find((id) => id === (search as Record<string, unknown>)["osa"]) ?? ids?.[0] ?? null;
  return { scene, feature };
}
function Navigation({ scene }: { scene: SceneId | undefined }) {
  return (
    <header>
      <a className="skip" href="#content">
        Liigu sisu juurde
      </a>
      <Link className="brand" to="/" aria-label="MAKE Ehituspartner – avaleht">
        <img src="/logo.png" width="215" height="80" alt="MAKE Ehituspartner" />
      </Link>
      <nav className="destinations" aria-label="Maja osad">
        {order.map((id) => {
          const Icon = icons[id];
          return (
            <Link
              key={id}
              to={destinations[id].path}
              data-go={id}
              aria-label={destinations[id].name}
              aria-current={scene === id ? "location" : undefined}
              data-current={scene === id || (scene === "hero" && id === "house")}
            >
              <Icon size={21} strokeWidth={1.65} />
              <span className="short">{short[id]}</span>
              <span className="long">{destinations[id].name}</span>
            </Link>
          );
        })}
      </nav>
      <Link className="works" to="/tehtud-tood">
        Tehtud tööd
      </Link>
      {scene === "contact" ? (
        <a className="quote" href={company.contact} target="_blank" rel="noreferrer">
          Küsi pakkumist <ArrowUpRight size={17} />
        </a>
      ) : (
        <Link className="quote" to="/kontakt">
          Küsi pakkumist <ArrowUpRight size={17} />
        </Link>
      )}
    </header>
  );
}
export function HouseExperience({ children }: { children: ReactNode }) {
  const { scene, feature } = useDestination();
  const [chapter, setChapter] = useState<SceneId>("hero");
  const { view, loaded, pending, choose, failed } = useView();
  const navigate = useNavigate();
  useEffect(() => {
    if (scene !== "interior") return;
    function exit(e: KeyboardEvent) {
      if (e.key === "Escape") void navigate({ to: "/maja" });
    }
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [navigate, scene]);
  return (
    <div
      className={
        "experience " +
        (lightsOn(view) ? "lights-on " : "") +
        (view.mode === "plan" ? "is-plan" : "")
      }
      data-route={scene ?? "works"}
    >
      <Navigation scene={scene === "hero" ? chapter : scene} />
      {scene && (
        <div className="explorer">
          <Viewport scene={scene} feature={feature} loaded={loaded} onChapter={setChapter} />
          <div className="toolbar">
            <div role="group" aria-label="Vaade" className="views" aria-busy={!!pending}>
              {(["day", "evening", "plan"] as const).map((mode) => {
                const Icon = modes[mode];
                return (
                  <button
                    key={mode}
                    data-mode={mode}
                    aria-pressed={mode === view.mode}
                    onClick={() => void choose(mode)}
                  >
                    <Icon size={16} />
                    {viewLabels[mode]}
                  </button>
                );
              })}
            </div>
            {failed && <span role="alert">Vaadet ei saanud laadida. Proovi uuesti.</span>}
            <small>Illustratiivne {view.mode === "plan" ? "joonis" : "vaade"}</small>
          </div>
        </div>
      )}
      <main id="content" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
