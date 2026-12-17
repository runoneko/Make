import { useMemo } from "react";
import { planFocus, type PlanGroup } from "@/lib/house-plan";

/**
 * Line drawing pinned to the artwork. `.plan-sheet` is swept in and out by the view
 * controller with an interruptible clip-path transition.
 */
export function PlanLayer({
  groups,
  ghost,
  focus,
  sky = false,
}: {
  groups: PlanGroup[];
  ghost: string;
  focus: string | null;
  sky?: boolean;
}) {
  const focused = useMemo(() => planFocus(focus, groups), [focus, groups]);
  return (
    <div className={`plan ${sky ? "with-sky" : ""}`} aria-hidden="true">
      <div className="plan-sheet">
        <div className="plan-paper" />
        <img className="plan-ghost" src={ghost} alt="" />
        <svg
          className={`plan-drawing ${focused.size ? "has-focus" : ""}`}
          viewBox="0 0 1672 941"
          preserveAspectRatio="none"
        >
          {groups.map((group) => {
            return (
              <g
                key={group.id}
                className={`pg t${group.tier} ${focused.has(group.id) ? "focus" : ""}`}
              >
                <path d={group.paths.join("")} pathLength={1} />
              </g>
            );
          })}
          {groups.map((group) =>
            group.label ? (
              <text
                key={`l-${group.id}`}
                className={`plan-label ${focused.has(group.id) ? "focus" : ""}`}
                x={group.label[1]}
                y={group.label[2]}
              >
                {group.label[0].toUpperCase()}
              </text>
            ) : null,
          )}
        </svg>
      </div>
    </div>
  );
}
