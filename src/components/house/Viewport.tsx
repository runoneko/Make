import { Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { Plus, DoorOpen, Mail, ArrowLeft } from "lucide-react";
import {
  door,
  mailbox,
  destinations,
  type SceneId,
  type FeatureId,
  type spots,
} from "@/lib/house-world";
import { serviceFeatures } from "@/lib/house-content";
import { exteriorPlan, interiorPlan } from "@/lib/house-plan";
import { blueprints, type BlueprintId } from "@/lib/house-blueprint";
import { PlanLayer } from "./PlanLayer";
import { Blueprint } from "./Blueprint";
import { NightLayers, InteriorDusk } from "./NightLayers";
import { useCamera } from "./useCamera";
import { useGestures } from "./useGestures";
import type { useView } from "./useView";

type Pin = keyof typeof spots;
const targets: Record<Pin, [SceneId, FeatureId | null, string]> = {
  roof: ["construction", "roof", "Katus"],
  facade: ["construction", "facade", "Fassaad"],
  terrace: ["exterior", "terrace", "Terrass"],
  door: ["interior", null, "Astu sisse"],
  mailbox: ["contact", null, "Kontakt"],
  walls: ["interior", "walls", "Seinad"],
  painting: ["interior", "painting", "Maalritööd"],
  details: ["interior", "details", "Detailid"],
};
const areas = {
  roof: blueprints.roof.wash + " M822 146H873V221H822Z",
  facade: blueprints.facade.primary[0] + " M560 383H1315V652H835V425H648V640H560Z",
  terrace: "M1318 389H1648V635H1672V674H1318Z",
  door: "M648 426H835V636H648Z",
  mailbox: "M" + mailbox.x + " " + mailbox.y + "h96v127h-5v137h-12V727h-65v149h-14Z",
  walls: "M117 256L451 62L715 268V601H630V282H214V600H117Z",
  painting: blueprints.painting.primary[0],
  details: blueprints.details.primary.join(" "),
};
const media = "/make-media/make-";
type Props = {
  onChapter: (s: SceneId) => void;
  scene: SceneId;
  feature: FeatureId | null;
  loaded: ReturnType<typeof useView>["loaded"];
};
export function Viewport({ scene, feature, loaded, onChapter }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const active = useCamera(stage, scene, feature, onChapter);
  const gestures = useGestures(active);
  const navigate = useNavigate();
  const [preview, setPreview] = useState<BlueprintId | null>(null);
  const inside = scene === "interior";
  const [visited, setVisited] = useState(inside);
  useEffect(() => {
    if (inside) setVisited(true);
    setPreview(null);
  }, [scene, inside]);
  const roomReady = inside || visited;
  const highlight =
    active === "contact"
      ? "mailbox"
      : inside
        ? null
        : (feature ?? (active === "house" ? preview : null));
  const exteriorPins: Pin[] = ["roof", "facade", "terrace", "door", "mailbox"];
  const interiorPins: Pin[] = ["walls", "painting", "details"];
  const pins = [...exteriorPins, ...interiorPins];
  function region(id: Pin) {
    const [to, part] = targets[id];
    return (
      <path
        key={id}
        d={areas[id]}
        data-area={id}
        onClick={() =>
          void navigate({
            to: destinations[to].path,
            search: part ? { osa: part } : {},
            resetScroll: scene !== to,
          })
        }
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setPreview(id);
        }}
        onPointerLeave={() => setPreview(null)}
      />
    );
  }
  return (
    <div
      ref={stage}
      className="viewport"
      role="group"
      aria-label="Interaktiivne maja"
      {...gestures}
    >
      <div className="world plane">
        <img
          className="master-image"
          src={media + "exterior-spatial.webp"}
          srcSet={
            media + "exterior-spatial-small.webp 960w, " + media + "exterior-spatial.webp 1672w"
          }
          sizes={
            scene === "hero" || scene === "house" ? "(max-width: 760px) 100vw, 1672px" : "1672px"
          }
          width="1672"
          height="941"
          alt=""
          fetchPriority="high"
        />
        <img className="sky-extension" src={media + "sky-extension.webp"} alt="" />
        {loaded.night && <NightLayers />}
        {loaded.plan && (
          <PlanLayer
            groups={exteriorPlan}
            ghost={media + "exterior-plan.webp"}
            focus={highlight}
            sky
          />
        )}
        {highlight && (
          <Blueprint
            key={highlight}
            id={highlight}
            variant={active === "house" ? "preview" : "draw"}
          />
        )}
        <div
          className="opening"
          style={{ left: door.x, top: door.y, width: door.w, height: door.h }}
        >
          {roomReady && (
            <>
              <img src={media + "interior.webp"} alt="" />
              {loaded.night && (
                <img className="night-fade" src={media + "interior-night.webp"} alt="" />
              )}
              {loaded.plan && <img className="drawing" src={media + "interior-plan.webp"} alt="" />}
            </>
          )}
          <div className="leaf">
            {roomReady && (
              <>
                <img src={media + "door-leaf.webp"} alt="" />
                {loaded.night && (
                  <img className="night-fade" src={media + "door-leaf-night.webp"} alt="" />
                )}
                {loaded.plan && (
                  <img className="drawing" src={media + "door-leaf-plan.webp"} alt="" />
                )}
              </>
            )}
          </div>
        </div>
        <svg className="hits outside" aria-hidden="true" viewBox="0 0 1672 941">
          {exteriorPins.map(region)}
        </svg>
      </div>
      <div className="portal">
        <div className="room plane">
          {roomReady && (
            <>
              <img className="master-image" src={media + "interior.webp"} alt="" />
              {loaded.night && <InteriorDusk />}
              {loaded.plan && (
                <PlanLayer
                  groups={interiorPlan}
                  ghost={media + "interior-plan.webp"}
                  focus={inside ? feature : null}
                />
              )}
              {inside && feature && <Blueprint key={feature} id={feature} />}
              <svg className="hits inside" aria-hidden="true" viewBox="0 0 1672 941">
                {interiorPins.map(region)}
              </svg>
            </>
          )}
        </div>
      </div>
      {pins.map((id) => {
        const [target, part, label] = targets[id];
        const Icon = id === "door" ? DoorOpen : id === "mailbox" ? Mail : Plus;
        const indoor = target === "interior" && part;
        return (
          <Link
            key={id}
            className={"pin " + (indoor ? "inside" : "outside")}
            data-pin={id}
            to={destinations[target].path}
            search={part ? { osa: part } : {}}
            resetScroll={target !== scene}
            aria-label={indoor ? serviceFeatures[indoor].title : label}
            title={label}
            onFocus={() => setPreview(id)}
            onBlur={() => setPreview(null)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setPreview(id);
            }}
            onPointerLeave={() => setPreview(null)}
            data-selected={feature === part && part != null}
          >
            <i>
              <Icon size={16} />
            </i>
            <span>{label}</span>
          </Link>
        );
      })}
      {inside && (
        <Link className="exit" to="/maja">
          <ArrowLeft size={17} />
          Tagasi õue
        </Link>
      )}
    </div>
  );
}
