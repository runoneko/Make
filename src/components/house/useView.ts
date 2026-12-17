import { useEffect, useRef, useState } from "react";
import { initialView, selectView, type ViewMode, type ViewState } from "@/lib/house-modes";
import { nightSources } from "./NightLayers";
const plans = ["exterior", "interior", "door-leaf"].map(
  (n) => "/make-media/make-" + n + "-plan.webp",
);
const storageKey = "make:view";
export function useView() {
  const [view, setView] = useState(initialView);
  const [loaded, setLoaded] = useState({ night: false, plan: false });
  const [pending, setPending] = useState<ViewMode | null>(null);
  const [failed, setFailed] = useState(false);
  const desired = useRef(view);
  const sequence = useRef(0);
  async function choose(mode: ViewMode, previous: ViewState = desired.current) {
    const next = selectView(previous, mode);
    desired.current = next;
    const ticket = ++sequence.current;
    setFailed(false);
    const night = next.base === "evening",
      plan = mode === "plan";
    const files = [
      ...(night && !loaded.night ? nightSources : []),
      ...(plan && !loaded.plan ? plans : []),
    ];
    if (files.length) {
      setPending(mode);
      try {
        await Promise.all(
          files.map((src) => {
            const img = new Image();
            img.src = src;
            return img.decode();
          }),
        );
      } catch {
        if (ticket === sequence.current) {
          desired.current = view;
          setPending(null);
          setFailed(true);
        }
        return;
      }
      if (ticket !== sequence.current) return;
      setLoaded((old) => ({ night: old.night || night, plan: old.plan || plan }));
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    if (ticket !== sequence.current) return;
    setView(next);
    setPending(null);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Storage is optional. */
    }
  }
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (saved && ["day", "evening", "plan"].includes(saved.mode))
        void choose(
          saved.mode,
          selectView(initialView, saved.base === "evening" ? "evening" : "day"),
        );
    } catch {
      /* Ignore unavailable storage. */
    }
    const sync = () => document.documentElement.toggleAttribute("data-hidden", document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      ++sequence.current;
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return { view, loaded, pending, failed, choose };
}
