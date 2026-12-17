import { describe, expect, it } from "vitest";
import { initialView, lightsOn, selectView } from "@/lib/house-modes";
import { exteriorPlan, interiorPlan, planFocus } from "@/lib/house-plan";

describe("Three views of one building", () => {
  it("keeps the evening lights beneath the drawing and drops them on return to day", () => {
    const evening = selectView(initialView, "evening");
    const plan = selectView(evening, "plan");
    expect(plan).toEqual({ mode: "plan", base: "evening" });
    expect(lightsOn(plan)).toBe(true);
    expect(lightsOn(selectView(plan, "day"))).toBe(false);
    expect(selectView(selectView(initialView, "plan"), "evening")).toEqual({
      mode: "evening",
      base: "evening",
    });
  });
  it("emphasises the drawing groups that belong to a service", () => {
    expect([...planFocus("roof", exteriorPlan)]).toEqual(
      expect.arrayContaining(["roof", "seams", "chimney"]),
    );
    expect(planFocus("roof", exteriorPlan).has("deck")).toBe(false);
    expect([...planFocus("terrace", exteriorPlan)]).toEqual(
      expect.arrayContaining(["shelter", "screens", "deck"]),
    );
    expect(planFocus("details", interiorPlan).has("slats")).toBe(true);
    expect(planFocus(null, exteriorPlan).size).toBe(0);
  });
  it("keeps every drawn coordinate inside the artwork space", () => {
    for (const group of [...exteriorPlan, ...interiorPlan]) {
      for (const [, x, y] of group.paths.join("").matchAll(/[ML](-?\d+) (-?\d+)/g)) {
        expect(Number(y)).toBeGreaterThanOrEqual(0);
        expect(Number(y)).toBeLessThanOrEqual(941);
        expect(Number(x)).toBeLessThanOrEqual(1672 + 1);
      }
    }
  });
});
