import { useNavigate } from "@tanstack/react-router";
import { useRef, type PointerEvent, type MouseEvent } from "react";
import { destinations, order, type SceneId } from "@/lib/house-world";
type Point = { x: number; y: number };
export function swipeTarget(scene: SceneId, dx: number, dy: number) {
  if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.65) return;
  return order[order.indexOf(scene === "hero" ? "house" : scene) + (dx < 0 ? 1 : -1)];
}
// Native pan-y and pinch zoom own vertical/multi-touch gestures. Never use a speed cutoff.
export function useGestures(scene: SceneId) {
  const navigate = useNavigate();
  const origin = useRef<(Point & { id: number; scroll: number }) | null>(null);
  const suppress = useRef(false);
  return {
    onPointerDown(e: PointerEvent) {
      suppress.current = false;
      origin.current =
        e.isPrimary && e.pointerType !== "mouse" && e.clientX > 20 && e.clientX < innerWidth - 20
          ? { id: e.pointerId, x: e.clientX, y: e.clientY, scroll: scrollY }
          : null;
    },
    onPointerMove(e: PointerEvent) {
      const p = origin.current;
      if (!p || e.pointerId !== p.id) return;
      const dx = Math.abs(e.clientX - p.x),
        dy = Math.abs(e.clientY - p.y);
      if (dx + dy > 14) suppress.current = true;
      if (dy > 12 && dy > dx) origin.current = null;
    },
    onPointerCancel() {
      origin.current = null;
    },
    onPointerUp(e: PointerEvent) {
      const p = origin.current;
      origin.current = null;
      if (!p || p.id !== e.pointerId || Math.abs(scrollY - p.scroll) > 4) return;
      const target = swipeTarget(scene, e.clientX - p.x, e.clientY - p.y);
      if (target) {
        suppress.current = true;
        void navigate({ to: destinations[target].path });
      }
    },
    onClickCapture(e: MouseEvent) {
      if (suppress.current && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };
}
