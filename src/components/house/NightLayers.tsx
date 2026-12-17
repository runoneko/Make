import boxes from "@/lib/night-lights.json";

/**
 * Evening: a dusk grade of the exterior plus one layer per light source, switched on in turn.
 * The supplied V4 layers use traced glazing: each window pane is masked exactly, the daylight
 * scenery behind the glass is replaced by a lit room, and spill is a multiplicative relight.
 * Box positions in night-lights.json use native pixels.
 */
const M = "/make-media/";
const order = ["entry", "living", "kitchen", "terrace"] as const;

export const nightSources = [
  "make-exterior-night",
  "make-sky-extension-night",
  "make-door-leaf-night",
  "make-interior-night",
  ...order.map((name) => `make-light-${name}`),
].map((name) => `${M}${name}.webp`);

export function NightLayers() {
  return (
    <div className="night-layers">
      <img className="sky-extension night-fade" src={`${M}make-sky-extension-night.webp`} alt="" />
      <img className="master-image night-fade" src={`${M}make-exterior-night.webp`} alt="" />
      {order.map((name, index) => {
        const [x, y, width, height] = boxes[name] as [number, number, number, number];
        return (
          <img
            key={name}
            className={`night-light light-${index}`}
            src={`${M}make-light-${name}.webp`}
            style={{
              left: `${(x / 1672) * 100}%`,
              top: `${(y / 941) * 100}%`,
              width: `${(width / 1672) * 100}%`,
              height: `${(height / 941) * 100}%`,
            }}
            alt=""
          />
        );
      })}
      {/* Original reflected trees and sky, confined to glazing above the furniture. */}
      <svg className="reflections night-light light-2" viewBox="0 0 1672 941" aria-hidden="true">
        <defs>
          <clipPath id="panes">
            <path d="M194 418H252V563H194Z M263 418H396V563H263Z M405 418H464V563H405Z M999 441H1047V548H999Z M1054 441H1157V548H1054Z M1163 441H1214V548H1163Z M655 440H681V583H655Z M804 440H828V583H804Z" />
          </clipPath>
        </defs>
        <image
          href="/make-media/make-exterior-spatial.webp"
          clipPath="url(#panes)"
          width="1672"
          height="941"
        />
      </svg>
    </div>
  );
}

/** The same room in the evening: dusk through the glass, lamps and fireplace lit. */
export function InteriorDusk() {
  return <img className="interior-night night-fade" src={`${M}make-interior-night.webp`} alt="" />;
}
