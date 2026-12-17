import { describe, it, expect } from "vitest";
import {
  chapterProgress,
  verticalCamera,
  frameFor,
  doorway,
  sceneFromPath,
  scenes,
  destinations,
  spots,
  door,
  IMAGE,
} from "@/lib/house-world";
import { swipeTarget } from "@/components/house/useGestures";
import {
  projects,
  sceneFeatures,
  serviceFeatures,
  constructionServices,
  exteriorServices,
  interiorServices,
} from "@/lib/house-content";
import { exteriorPlan, interiorPlan, planFocus } from "@/lib/house-plan";
import { existsSync } from "node:fs";

describe("Navigation and assets", () => {
  it("round-trips the six scene paths and rejects unknown paths", () => {
    expect(scenes.length).toBe(6);
    for (const s of scenes) expect(sceneFromPath(destinations[s].path)).toBe(s);
    expect(sceneFromPath("/missing")).toBeUndefined();
  });
  it("has a drawing and a service route for each detail", () => {
    const ids = Object.values(sceneFeatures).flat();
    expect(new Set(ids).size).toBe(10);
    for (const id of ids) {
      const scene = serviceFeatures[id].scene;
      expect(sceneFeatures[scene]).toContain(id);
      expect(
        planFocus(id, scene === "interior" ? interiorPlan : exteriorPlan).size,
      ).toBeGreaterThan(0);
    }
  });
  it("retains the eight categories and nine local project references", () => {
    expect(new Set([...constructionServices, ...exteriorServices, ...interiorServices]).size).toBe(
      8,
    );
    expect(new Set(projects.map((p) => p.url)).size).toBe(9);
    for (const p of projects)
      expect(existsSync("public/projects/" + Number(p.number) + ".webp")).toBe(true);
  });
  it("accepts a measured horizontal drag and rejects vertical motion or outward edge drags", () => {
    expect(swipeTarget("hero", -45, 13)).toBe("exterior");
    expect(swipeTarget("house", 54, -8)).toBe("construction");
    expect(swipeTarget("construction", 64, 2)).toBeUndefined();
    expect(swipeTarget("interior", -50, 39)).toBeUndefined();
    expect(swipeTarget("contact", -90, 12)).toBeUndefined();
    expect(swipeTarget("house", 38, 0)).toBeUndefined();
  });
});
describe("Shared projection", () => {
  it("maps actual chapter bounds even when the last one is short", () => {
    const points = [0, 844, 1500];
    expect([-20, 422, 844, 1172, 1500, 9999].map((y) => chapterProgress(y, points))).toEqual([
      0, 0.5, 1, 1.5, 2, 2,
    ]);
    expect(chapterProgress(0, [0, 0, 0])).toBe(0);
  });
  it.each([
    [320, 208],
    [390, 254],
    [768, 451],
    [1280, 724],
    [2560, 1004],
  ])("anchors markers at %i by %i", (w, h) => {
    const compact = w < 1000,
      size = { w, h, compact, panel: compact ? 0 : 430 };
    const house = frameFor("house", size);
    expect(house.s * IMAGE.width).toBeCloseTo(w);
    expect(verticalCamera(1, size)).toEqual(house);
    expect(verticalCamera(2, size)).toEqual(frameFor("contact", size));
    if (compact) expect(verticalCamera(0, size)).toEqual(house);
    for (const [x, y] of [spots.roof, spots.facade, spots.terrace, spots.door, spots.mailbox]) {
      expect(house.x + house.s * x).toBeGreaterThan(21);
      expect(house.x + house.s * x).toBeLessThan(w - 21);
      expect(house.y + house.s * y).toBeGreaterThan(21);
      expect(house.y + house.s * y).toBeLessThan(h - 21);
    }
  });
  it("opens before expanding the portal, with matching exit samples", () => {
    expect(spots.door).toEqual([door.x + door.w / 2, door.y + door.h / 2]);
    expect(doorway(0)).toEqual({ approach: 0, open: 0, portal: 0 });
    expect(doorway(0.54).open).toBeGreaterThan(70);
    expect(doorway(0.54).portal).toBe(0);
    expect(doorway(1)).toEqual({ approach: 1, open: 82, portal: 1 });
    for (let i = 100; i > 0; i--)
      expect(doorway((i - 1) / 100).portal).toBeLessThanOrEqual(doorway(i / 100).portal);
  });
});
