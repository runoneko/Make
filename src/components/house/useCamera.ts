import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import {
  blend,
  cameraEase,
  chapterProgress,
  clamp,
  door,
  doorway,
  frameFor,
  lerp,
  spots,
  verticalCamera,
  type FeatureId,
  type Frame,
  type SceneId,
  type Size,
} from "@/lib/house-world";

type Pose = { outside: Frame; inside: Frame; crossing: number };
const transform = (node: HTMLElement, f: Frame) => {
  node.style.transform = "translate3d(" + f.x + "px," + f.y + "px,0) scale(" + f.s + ")";
};

// The only writer of image, portal and annotation transforms. No reads in the paint loop
// except native scroll position. An interrupted route starts at the last painted pose.
export function useCamera(
  stage: RefObject<HTMLDivElement | null>,
  scene: SceneId,
  feature: FeatureId | null,
  onChapter: (s: SceneId) => void,
) {
  const pose = useRef<Pose | null>(null);
  const [chapter, setChapter] = useState<SceneId>(scene);
  useLayoutEffect(() => {
    const el = stage.current!;
    const world = el.querySelector<HTMLElement>(".world")!;
    const room = el.querySelector<HTMLElement>(".room")!;
    const portal = el.querySelector<HTMLElement>(".portal")!;
    const leaf = el.querySelector<HTMLElement>(".leaf")!;
    const opening = leaf.parentElement!;
    const pins = Array.from(el.querySelectorAll<HTMLElement>("[data-pin]")).map((node) => ({
      node,
      coords: spots[node.dataset["pin"] as keyof typeof spots],
      inside: node.classList.contains("inside"),
    }));
    const content = document.getElementById("content");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let layout: Size,
      anchors: number[] = [],
      lastChapter: SceneId | undefined;
    let frame = 0,
      from = pose.current,
      start = performance.now();
    const entering = scene === "interior";
    const end = Number(entering);
    const distance = Math.abs(end - (from?.crossing ?? end));
    let duration = from ? (distance ? (entering ? 1280 : 1060) * distance : 520) : 0;
    function paint(now: number) {
      frame = 0;
      const { w, h, compact } = layout;
      const progress = compact ? 1 : chapterProgress(window.scrollY, anchors);
      const current =
        scene === "hero"
          ? progress < 0.54
            ? "hero"
            : progress < 1.53
              ? "house"
              : "contact"
          : scene;
      if (current !== lastChapter) {
        lastChapter = current;
        setChapter(current);
        if (scene === "hero") onChapter(current);
        el.dataset["active"] = current;
      }
      const exterior =
        scene === "hero"
          ? verticalCamera(reduce.matches ? Math.round(progress) : progress, layout)
          : frameFor(
              entering ? "house" : (feature ?? (scene === "contact" ? "contact" : "house")),
              layout,
            );
      const interior = frameFor(entering && feature ? feature : "walls", layout);
      const t = duration && !reduce.matches ? clamp((now - start) / duration, 0, 1) : 1;
      const crossing = lerp(from?.crossing ?? end, end, t);
      const { approach, open, portal: expansion } = doorway(crossing);
      const stop = frameFor("door", layout);
      let outside = blend(from?.outside ?? exterior, exterior, cameraEase(t));
      if (distance) {
        if (entering) {
          const initial = doorway(from!.crossing).approach;
          outside = blend(
            from!.outside,
            stop,
            initial === 1 ? 1 : (approach - initial) / (1 - initial),
          );
        } else {
          const initial = doorway(from!.crossing).approach;
          outside = blend(exterior, from!.outside, initial ? approach / initial : 0);
        }
      } else if (entering) outside = stop;
      const inside = blend(from?.inside ?? interior, interior, cameraEase(t));
      pose.current = { outside, inside, crossing };
      // A detail can extend behind the editorial panel. Cover the full width when the panel leaves.
      if (feature !== "roof") outside.x = Math.max(outside.x, w - outside.s * 1672);
      transform(world, outside);
      transform(room, inside);
      opening.style.visibility = open > 0 ? "visible" : "hidden";
      leaf.style.transform = "rotateY(-" + open + "deg)";
      portal.style.visibility = expansion > 0 ? "visible" : "hidden";
      if (expansion > 0 && expansion < 1) {
        const l = outside.x + door.x * outside.s,
          top = outside.y + door.y * outside.s;
        const inset = [top, w - l - door.w * outside.s, h - top - door.h * outside.s, l];
        portal.style.clipPath =
          "inset(" + inset.map((p) => Math.max(0, p * (1 - expansion)) + "px").join(" ") + ")";
      } else portal.style.clipPath = "none";
      for (const {
        node,
        coords: [px, py],
        inside: inRoom,
      } of pins) {
        const f = inRoom ? inside : outside;
        const x = f.x + px * f.s,
          y = f.y + py * f.s;
        node.style.transform = "translate3d(" + (x - 22) + "px," + (y - 22) + "px,0)";
        const hidden =
          x < 21 ||
          x > w - 21 ||
          y < 21 ||
          y > h - 21 ||
          (!compact && inRoom && x > w - layout.panel - 24);
        if (node.hidden !== hidden) node.hidden = hidden;
      }
      el.toggleAttribute("data-crossing", crossing > 0 && crossing < 1);
      if (t < 1) request();
    }
    function request() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function measure() {
      const w = el.clientWidth,
        h = el.clientHeight;
      const compact = getComputedStyle(el).getPropertyValue("--compact").trim() === "1";
      if (layout && (layout.w !== w || layout.h !== h)) duration = 0;
      layout = {
        w,
        h,
        compact,
        panel: compact ? 0 : parseFloat(getComputedStyle(el).getPropertyValue("padding-right")),
      };
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const journey = content?.querySelector(".journey");
      anchors = Array.from(journey?.children ?? [], (node) =>
        Math.min(max, (node as HTMLElement).offsetTop),
      );
      request();
    }
    function scroll() {
      if (!layout.compact) {
        duration = 0;
        request();
      }
    }
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    if (content) resize.observe(content);
    if (scene === "hero") window.addEventListener("scroll", scroll, { passive: true });
    reduce.addEventListener("change", request);
    document.addEventListener("visibilitychange", request);
    measure();
    cancelAnimationFrame(frame);
    paint(start);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", scroll);
      reduce.removeEventListener("change", request);
      document.removeEventListener("visibilitychange", request);
    };
  }, [scene, feature, stage, onChapter]);
  return scene === "hero" ? chapter : scene;
}
