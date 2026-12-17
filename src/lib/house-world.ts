export type SceneId = "hero" | "house" | "construction" | "exterior" | "interior" | "contact";
export type FeatureId =
  | "building"
  | "roof"
  | "facade"
  | "foundation"
  | "terrace"
  | "paving"
  | "exterior-facade"
  | "walls"
  | "painting"
  | "details";

export const IMAGE = { width: 1672, height: 941 };
export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));
export const lerp = (a: number, b: number, t: number) => (t === 1 ? b : a + (b - a) * t);

/** A smooth, symmetric camera ease with no mid-transition snap. */
export function cameraEase(t: number) {
  const p = clamp(t, 0, 1);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

/**
 * Scroll progress through the chapters of the home page, from their measured document tops.
 * `anchors[i]` is where chapter i is framed; the last one is capped at the maximum scroll so
 * the final framing is always reachable, whatever the browser's viewport height.
 */
export function chapterProgress(scrollY: number, anchors: number[]) {
  const first = anchors[0];
  if (first === undefined || anchors.length < 2 || scrollY <= first) return 0;
  for (let i = 0; i < anchors.length - 1; i += 1) {
    const a = anchors[i]!;
    const b = anchors[i + 1]!;
    if (scrollY < b) return clamp(i + (scrollY - a) / Math.max(1, b - a), 0, anchors.length - 1);
  }
  return anchors.length - 1;
}

export const destinations = {
  hero: { path: "/", name: "Avaleht" },
  house: { path: "/maja", name: "Maja" },
  construction: { path: "/ehitustood", name: "Ehitustööd" },
  exterior: { path: "/valitood", name: "Välitööd" },
  interior: { path: "/siseviimistlus", name: "Siseviimistlus" },
  contact: { path: "/kontakt", name: "Kontakt" },
} as const;
export const scenes = Object.keys(destinations) as SceneId[];
export function sceneFromPath(path: string) {
  return scenes.find((id) => destinations[id].path === (path.replace(/\/$/, "") || "/"));
}
export const order = ["construction", "house", "exterior", "interior", "contact"] as const;
export const door = { x: 700, y: 438, w: 83, h: 193 };
export const mailbox = { x: 1138, y: 600, w: 96, h: 127 };
export const spots = {
  roof: [925, 297],
  facade: [314, 351],
  door: [door.x + door.w / 2, door.y + door.h / 2],
  terrace: [1484, 464],
  mailbox: [mailbox.x + 48, mailbox.y + 64],
  walls: [441, 232],
  painting: [776, 429],
  details: [963, 320],
} as const;

// Artwork coordinates, then the span of artwork to fit across the unobstructed view.
type Stop = readonly [number, number, number];
const stops: Record<FeatureId | "contact" | "door", Stop> = {
  building: [707, 442, 1450],
  roof: [847, 285, 1090],
  facade: [340, 454, 835],
  foundation: [511, 646, 1020],
  terrace: [1460, 520, 555],
  paving: [736, 765, 873],
  "exterior-facade": [1107, 533, 687],
  walls: [604, 430, 1530],
  painting: [776, 417, 1010],
  details: [951, 445, 920],
  contact: [1186, 717, 624],
  door: [741.5, 534.5, 412],
};
export type Frame = { x: number; y: number; s: number };
export type Size = { w: number; h: number; compact: boolean; panel: number };
export function frameFor(
  key: FeatureId | "door" | "hero" | "house" | "contact",
  size: Size,
): Frame {
  const { w, h, compact, panel } = size;
  const { width: W, height: H } = IMAGE;
  const fit = w / W;
  if (key === "house" || (key === "hero" && compact)) {
    // Keep the entire facade, including the terrace. Crop only foreground/sky on ultrawide displays.
    const s = fit;
    return { s, x: 0, y: Math.max(h - H * s, (h - 1008 * s) * 0.5, -120 * s) };
  }
  if (key === "hero") {
    const s = Math.max(w / 1300, h / 900);
    return { s, x: (w - W * s) * 0.46, y: h * 0.59 - 190 * s };
  }
  const [cx, cy, span] = stops[key];
  const room = ["walls", "painting", "details"].includes(key);
  const leftPanel = ["terrace", "paving", "exterior-facade"].includes(key);
  const side = panel;
  const free = w - side;
  const s = Math.max(fit, free / span, h / (room ? H : 1301));
  const center = (leftPanel ? side : 0) + free / 2;
  // Only clip the right edge underneath an opaque, stationary service panel.
  const minX = (key === "roof" ? free : w) - W * s;
  return {
    s,
    x: clamp(center - cx * s, minX, 0),
    y: clamp(h * (key === "roof" && !compact ? 0.42 : 0.5) - cy * s, h - H * s, room ? 0 : 360 * s),
  };
}
export function blend(a: Frame, b: Frame, t: number) {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) };
}
export function verticalCamera(progress: number, size: Size) {
  const p = clamp(progress, 0, 2);
  const t = p > 1 ? p - 1 : p;
  const house = frameFor("house", size);
  const ease = t * t * (3 - 2 * t);
  return p <= 1
    ? blend(frameFor("hero", size), house, ease)
    : blend(house, frameFor("contact", size), ease);
}
// A single reversible timeline. The portal grows only once the leaf clears the threshold.
export function doorway(t: number) {
  return {
    approach: cameraEase(t / 0.46),
    open: 82 * cameraEase((t - 0.26) / 0.34),
    portal: cameraEase((t - 0.55) / 0.45),
  };
}
