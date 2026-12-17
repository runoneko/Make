import type { CSSProperties } from "react";
import { IMAGE } from "@/lib/house-world";
import { blueprints, type BlueprintId } from "@/lib/house-blueprint";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Use the same native image coordinates for line work, hotspots and camera stops. */
export function Blueprint({
  id,
  variant = "draw",
}: {
  id: BlueprintId;
  variant?: "draw" | "preview";
}) {
  const { width, height } = IMAGE;
  const plan = blueprints[id];
  const full = variant === "draw";
  const strokes = (paths: string[], kind: string, start: number, step: number) =>
    paths.map((d, i) => (
      <g key={d} style={delay(start + Math.min(i * step, 420))}>
        <path className={`bp-halo ${kind}`} d={d} pathLength={1} />
        <path className={`bp-line ${kind}`} d={d} pathLength={1} />
      </g>
    ));
  return (
    <svg
      className={`blueprint bp-${variant}`}
      data-blueprint={id}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {full && (
        <defs>
          <pattern
            id={`hatch-${id}`}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <path className="bp-hatch-line" d="M0 0 V14" />
          </pattern>
          {plan.wash && (
            <clipPath id={`clip-${id}`}>
              <path d={plan.wash} />
            </clipPath>
          )}
          <linearGradient id={`scan-${id}`}>
            <stop offset="0" stopColor="#bfe0ff" stopOpacity="0" />
            <stop offset="0.92" stopColor="#bfe0ff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <pattern id={`grid-${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path className="bp-grid-line" d="M24 0 H0 V24" />
          </pattern>
        </defs>
      )}
      {full && plan.wash && (
        <g className="bp-xray">
          <path d={plan.wash} className="bp-wash" />
          <path d={plan.wash} fill={`url(#grid-${id})`} />
          <g clipPath={`url(#clip-${id})`}>
            <rect
              className="bp-scan"
              x={-240}
              y="0"
              width="240"
              height={height}
              fill={`url(#scan-${id})`}
            />
          </g>
        </g>
      )}
      {full && plan.hatch && (
        <path className="bp-hatch" d={plan.hatch} fill={`url(#hatch-${id})`} />
      )}
      {strokes(plan.primary, "primary", 250, 70)}
      {variant !== "preview" &&
        plan.guides?.map((d) => <path key={d} className="bp-guide" d={d} />)}
      {strokes(plan.openings ?? [], "secondary", 620, 90)}
      {full && strokes(plan.secondary ?? [], "secondary", 520, 45)}
      {full &&
        plan.marks?.map(([x, y], i) => (
          <g
            key={`${x}-${y}`}
            className="bp-mark"
            style={delay(420 + i * 50)}
            transform={`translate(${x} ${y})`}
          >
            <path d="M-10 0 H10 M0 -10 V10" />
            <circle r="3" />
          </g>
        ))}
    </svg>
  );
}
