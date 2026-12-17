import type { FeatureId } from "@/lib/house-world";

/**
 * Line work in the pixel space of the supplied 1672 × 941 artwork (exterior and interior).
 * Outlines, openings and roof seams were traced on those images; it is a graphic
 * interpretation, not a construction drawing.
 */
export type BlueprintId = FeatureId | "door" | "mailbox";

export type Blueprint = {
  primary: string[];
  secondary?: string[];
  guides?: string[];
  marks?: [number, number][];
  hatch?: string;
  /** Area briefly toned down while it is being "read" as a drawing. */
  wash?: string;
  /** Window and door openings, traced after the outline. */
  openings?: string[];
};

type Point = [number, number];
const line = (a: Point, b: Point) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
const mix = (a: Point, b: Point, t: number): Point => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
];
/** `count` lines joining edge a→b to edge c→d. */
const courses = (a: Point, b: Point, c: Point, d: Point, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / (count + 1);
    return line(mix(a, b, t), mix(c, d, t));
  });

const box = (x0: number, y0: number, x1: number, y1: number) =>
  `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1} Z`;
const corners = (x0: number, y0: number, x1: number, y1: number): Point[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

// Front gable, main roof and openings, as they appear in the photograph.
const gableRoof = "M59 376 L319 172 L582 377";
const mainRidge = "M383 218 L1227 219 L1360 378";
const mainEave = line([588, 378], [1360, 379]);
const roofArea =
  "M59 376 L319 172 L383 218 L1227 219 L1360 379 L582 379 L559 385 L319 200 L93 385 Z";
/** Standing seams fan out from a vanishing point above x≈795, matching the painted roof. */
const seams = Array.from({ length: 23 }, (_, i) => 421 + i * 35).map((top) => {
  const lean = ((top - 795) * 0.3) / 158; // x per y
  // Seams beside the gable stop at its verge instead of crossing onto it.
  const verge = (top - 319 + 1.283 * 172 - 220 * lean) / (1.283 - lean);
  const end = Math.min(378, Math.max(224, Math.round(verge)));
  return line([top, 220], [Math.round(top + lean * (end - 220)), end]);
});
const windows = [box(189, 410, 468, 632), box(997, 437, 1222, 565), box(648, 427, 834, 633)];
const mullions = [
  line([260, 412], [260, 630]),
  line([405, 412], [405, 630]),
  line([1053, 439], [1053, 563]),
  line([1166, 439], [1166, 563]),
  line([688, 429], [688, 631]),
  line([797, 429], [797, 631]),
];

export const blueprints: Record<BlueprintId, Blueprint> = {
  building: {
    primary: [
      "M93 658 L93 376 L59 376 L319 172 L383 218 L1227 219 L1360 379 L1302 385 L1302 655 L898 655",
      line([93, 658], [560, 658]),
    ],
    openings: windows,
    secondary: [
      gableRoof,
      mainEave,
      line([560, 385], [560, 660]),
      line([590, 397], [895, 397]),
      box(822, 146, 873, 239),
    ],
    guides: [
      line([93, 660], [93, 725]),
      line([1302, 660], [1302, 725]),
      line([93, 706], [1302, 706]),
    ],
    marks: [
      [319, 172],
      [1227, 219],
      [59, 376],
      [1360, 379],
      [93, 658],
      [1302, 655],
    ],
    wash: "M93 658 L93 376 L59 376 L319 172 L383 218 L1227 219 L1360 379 L1302 385 L1302 655 Z",
  },
  roof: {
    primary: [gableRoof, mainRidge, mainEave, line([383, 218], [582, 377])],
    secondary: [...seams, box(822, 146, 873, 239)],
    guides: [
      line([319, 172], [319, 120]),
      line([1227, 219], [1227, 150]),
      line([1360, 379], [1430, 379]),
    ],
    marks: [
      [319, 172],
      [383, 218],
      [1227, 219],
      [1360, 379],
      [59, 376],
    ],
    wash: roofArea,
  },
  facade: {
    primary: ["M93 658 L93 385 L319 200 L559 385 L560 658 Z"],
    openings: [windows[0]!, mullions[0]!, mullions[1]!],
    guides: [line([93, 385], [45, 385]), line([93, 658], [45, 658]), line([60, 385], [60, 658])],
    marks: [
      [93, 385],
      [319, 200],
      [559, 385],
      [560, 658],
      [93, 658],
    ],
    hatch: "M93 658 L93 385 L319 200 L559 385 L560 658 Z M189 410 L189 632 L468 632 L468 410 Z",
  },
  foundation: {
    primary: ["M93 658 L560 658 L560 670 L93 670 Z", "M898 652 L1302 652 L1302 668 L898 668 Z"],
    secondary: [
      line([566, 645], [898, 645]),
      line([564, 660], [899, 660]),
      line([563, 675], [900, 675]),
      line([563, 692], [900, 692]),
    ],
    guides: [
      line([93, 672], [93, 735]),
      line([1302, 672], [1302, 735]),
      line([93, 716], [1302, 716]),
    ],
    marks: [
      [93, 670],
      [560, 670],
      [898, 668],
      [1302, 668],
    ],
  },
  terrace: {
    primary: [
      "M1320 390 L1647 390 L1647 415 L1320 415",
      line([1630, 415], [1630, 636]),
      line([1646, 415], [1646, 636]),
      "M1322 624 L1672 626 L1672 673 L1322 672",
    ],
    secondary: [
      line([1429, 452], [1429, 624]),
      line([1516, 436], [1516, 626]),
      line([1322, 640], [1672, 641]),
      line([1322, 656], [1672, 657]),
    ],
    guides: [
      line([1647, 390], [1647, 330]),
      line([1320, 390], [1320, 330]),
      line([1320, 345], [1647, 345]),
    ],
    marks: [
      [1320, 390],
      [1647, 390],
      [1630, 636],
      [1322, 672],
    ],
    hatch: "M1429 440 L1626 420 L1626 625 L1429 620 Z",
  },
  paving: {
    primary: [
      line([570, 693], [398, 941]),
      line([886, 693], [1094, 941]),
      line([570, 693], [886, 693]),
    ],
    secondary: [
      ...courses([570, 693], [398, 941], [886, 693], [1094, 941], 5),
      ...courses([570, 693], [886, 693], [398, 941], [1094, 941], 3),
      line([1125, 920], [1672, 760]),
    ],
    marks: [
      [570, 693],
      [886, 693],
    ],
  },
  "exterior-facade": {
    primary: ["M897 402 L1302 402 L1302 652 L897 652 Z"],
    openings: [windows[1]!, mullions[2]!, mullions[3]!],
    marks: [
      [897, 402],
      [1302, 402],
      [1302, 652],
      [897, 652],
    ],
    hatch: "M897 402 L1302 402 L1302 652 L897 652 Z M997 437 L997 565 L1222 565 L1222 437 Z",
  },
  door: {
    primary: ["M700 631 L700 438 L783 438 L783 631"],
    openings: [box(648, 427, 834, 633)],
    marks: corners(700, 438, 783, 631).slice(0, 2),
  },
  mailbox: {
    primary: [
      box(1138, 600, 1234, 727),
      line([1145, 727], [1145, 874]),
      line([1225, 727], [1225, 862]),
    ],
    openings: [box(1157, 621, 1231, 636)],
    marks: [
      [1138, 600],
      [1234, 600],
    ],
  },
  // Interior.
  walls: {
    primary: [
      "M117 247 L450 70 L716 266",
      line([117, 247], [117, 560]),
      line([716, 266], [716, 640]),
    ],
    openings: ["M215 556 L215 289 L629 289 L629 596"],
    secondary: [line([0, 95], [117, 247]), line([450, 0], [450, 70]), line([716, 266], [1095, 0])],
    guides: [line([117, 278], [716, 278])],
    marks: [
      [117, 247],
      [450, 70],
      [716, 266],
    ],
  },
  painting: {
    primary: ["M718 268 L896 142 L896 293 L836 294 L836 597 L718 592 Z"],
    openings: [box(745, 523, 838, 610)],
    marks: [
      [718, 268],
      [896, 142],
      [836, 597],
      [718, 592],
    ],
    hatch:
      "M718 268 L896 142 L896 293 L836 294 L836 597 L718 592 Z M745 523 L745 610 L838 610 L838 523 Z",
  },
  details: {
    primary: [
      box(902, 258, 1018, 632),
      "M705 593 L956 640 L1018 627 L1018 697 L956 712 L705 640 Z",
    ],
    secondary: [
      ...courses([902, 258], [1018, 258], [902, 632], [1018, 632], 8),
      line([870, 410], [985, 410]),
      line([874, 481], [1000, 481]),
      line([956, 640], [956, 712]),
    ],
    marks: [
      [902, 258],
      [1018, 258],
      [1018, 697],
      [705, 593],
    ],
  },
};
