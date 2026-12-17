/** The three views of the same building. Changing view never moves the camera. */
export type ViewMode = "day" | "evening" | "plan";
export type ViewState = {
  mode: ViewMode;
  /** photograph kept under the drawing */ base: "day" | "evening";
};

export const initialView: ViewState = { mode: "day", base: "day" };

export function selectView(state: ViewState, mode: ViewMode): ViewState {
  return mode === "plan" ? { mode, base: state.base } : { mode, base: mode };
}

/** Lights stay on beneath the drawing when it was opened from the evening view. */
export const lightsOn = (state: ViewState) => state.base === "evening";

export const viewLabels: Record<ViewMode, string> = {
  day: "Päev",
  evening: "Õhtu",
  plan: "Projekt",
};
