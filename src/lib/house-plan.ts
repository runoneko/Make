import type { FeatureId } from "@/lib/house-world";

/**
 * The Projekt view: a complete line drawing of the supplied artwork (1672 × 941 px space).
 * Tier 1 = structure, 2 = materials and details, 3 = guides and context.
 * Everything was traced on the artwork; it is an illustration, not a construction drawing.
 */
export type PlanGroup = {
  id: string;
  tier: 1 | 2 | 3;
  for: FeatureId[];
  paths: string[];
  label?: [string, number, number];
};

type P = [number, number];
const L = (a: P, b: P) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
const box = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
const mix = (a: P, b: P, t: number): P => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
];
const courses = (a: P, b: P, c: P, d: P, n: number) =>
  Array.from({ length: n }, (_, i) =>
    L(mix(a, b, (i + 1) / (n + 1)), mix(c, d, (i + 1) / (n + 1))),
  );
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;

// Timber cladding on the gable: boards stop at the verges and around the window.
const gableTop = (x: number) =>
  x <= 319 ? 385 - ((x - 93) * 185) / 226 : 200 + ((x - 319) * 185) / 240;
const cladding = Array.from({ length: 31 }, (_, i) => 101 + i * 15).flatMap((x) => {
  const top = Math.round(gableTop(x)) + 2;
  return x > 186 && x < 471
    ? [L([x, top], [x, 408]), L([x, 634], [x, 656])]
    : [L([x, top], [x, 656])];
});
const seams = Array.from({ length: 23 }, (_, i) => 421 + i * 35).map((top) => {
  const lean = ((top - 795) * 0.3) / 158;
  const verge = (top - 319 + 1.283 * 172 - 220 * lean) / (1.283 - lean);
  const end = Math.min(378, Math.max(224, Math.round(verge)));
  return L([top, 220], [Math.round(top + lean * (end - 220)), end]);
});

export const exteriorPlan: PlanGroup[] = [
  // Roof
  {
    id: "roof",
    tier: 1,
    for: ["roof", "building"],
    label: ["Katus", 1010, 195],
    paths: [
      "M59 376L319 172L582 377",
      "M93 385L319 200L559 385",
      "M383 218L1227 219L1360 378",
      L([588, 379], [1360, 379]),
      L([383, 218], [582, 377]),
    ],
  },
  { id: "seams", tier: 2, for: ["roof"], paths: seams },
  {
    id: "chimney",
    tier: 1,
    for: ["roof"],
    paths: [
      box(822, 152, 873, 239),
      L([818, 146], [877, 146]),
      L([818, 146], [818, 152]),
      L([877, 146], [877, 152]),
    ],
  },
  {
    id: "eaves",
    tier: 2,
    for: ["roof", "facade"],
    paths: [
      L([588, 386], [1360, 386]),
      L([52, 380], [92, 380]),
      L([1300, 386], [1300, 652]),
      L([560, 386], [560, 660]),
      L([76, 386], [76, 650]),
      L([590, 397], [895, 397]),
      L([592, 418], [895, 418]),
    ],
  },
  // Walls
  {
    id: "gable",
    tier: 1,
    for: ["facade", "building"],
    label: ["Puitfassaad", 120, 300],
    paths: ["M93 385V658H560V385", L([560, 400], [597, 400]), L([597, 400], [597, 645])],
  },
  { id: "cladding", tier: 2, for: ["facade"], paths: cladding },
  {
    id: "render",
    tier: 1,
    for: ["exterior-facade", "building"],
    label: ["Krohvfassaad", 1240, 420],
    paths: ["M897 402H1302V652H897Z", L([836, 418], [836, 640]), L([650, 418], [650, 640])],
  },
  // Openings
  {
    id: "windows",
    tier: 1,
    for: ["facade", "exterior-facade", "building"],
    paths: [
      box(189, 410, 468, 632),
      box(997, 437, 1222, 565),
      L([185, 636], [472, 636]),
      L([993, 569], [1226, 569]),
    ],
  },
  {
    id: "glazing",
    tier: 2,
    for: ["facade", "exterior-facade"],
    paths: [
      L([260, 412], [260, 630]),
      L([405, 412], [405, 630]),
      L([1053, 439], [1053, 563]),
      L([1166, 439], [1166, 563]),
      box(196, 417, 461, 625),
      box(1004, 444, 1215, 558),
    ],
  },
  {
    id: "entrance",
    tier: 1,
    for: ["building"],
    label: ["Välisuks", 742, 418],
    paths: [
      box(648, 427, 834, 633),
      box(700, 438, 783, 631),
      box(656, 440, 682, 624),
      box(804, 440, 828, 624),
      L([772, 492], [772, 588]),
    ],
  },
  {
    id: "steps",
    tier: 2,
    for: ["foundation", "paving"],
    paths: [
      L([567, 637], [898, 637]),
      L([567, 637], [567, 650]),
      L([898, 637], [898, 650]),
      L([567, 650], [898, 650]),
      L([572, 660], [894, 660]),
      L([572, 677], [894, 677]),
      L([563, 692], [900, 692]),
      L([572, 650], [572, 692]),
      L([894, 650], [894, 692]),
    ],
  },
  {
    id: "plinth",
    tier: 2,
    for: ["foundation"],
    label: ["Sokkel", 330, 672],
    paths: [box(93, 658, 560, 670), box(898, 652, 1302, 668)],
  },
  // Terrace
  {
    id: "shelter",
    tier: 1,
    for: ["terrace"],
    label: ["Varjualune", 1480, 380],
    paths: [
      box(1320, 390, 1647, 415),
      box(1630, 415, 1646, 636),
      L([1320, 415], [1320, 463]),
      L([1320, 463], [1429, 452]),
      L([1429, 452], [1626, 422]),
    ],
  },
  {
    id: "screens",
    tier: 2,
    for: ["terrace"],
    paths: [
      L([1429, 452], [1429, 622]),
      L([1516, 438], [1516, 624]),
      L([1626, 422], [1626, 625]),
      ...courses([1429, 452], [1429, 622], [1626, 422], [1626, 625], 14),
    ],
  },
  {
    id: "deck",
    tier: 1,
    for: ["terrace"],
    paths: ["M1322 624L1672 626", "M1322 624V672L1672 673", L([1340, 655], [1672, 657])],
  },
  {
    id: "decking",
    tier: 2,
    for: ["terrace"],
    paths: [
      L([1322, 640], [1672, 641]),
      ...courses([1322, 624], [1672, 626], [1322, 640], [1672, 641], 3),
    ],
  },
  // Ground
  {
    id: "path",
    tier: 1,
    for: ["paving"],
    label: ["Sillutis", 735, 760],
    paths: [L([570, 693], [398, 941]), L([886, 693], [1094, 941]), L([570, 693], [886, 693])],
  },
  {
    id: "pavers",
    tier: 2,
    for: ["paving"],
    paths: [
      ...courses([570, 693], [398, 941], [886, 693], [1094, 941], 5),
      ...courses([570, 693], [886, 693], [398, 941], [1094, 941], 3),
    ],
  },
  {
    id: "kerbs",
    tier: 3,
    for: ["paving"],
    paths: [
      L([545, 690], [352, 941]),
      L([910, 690], [1128, 941]),
      L([1125, 924], [1672, 758]),
      L([1112, 941], [1672, 776]),
      L([20, 688], [545, 688]),
      L([910, 688], [1340, 688]),
    ],
  },
  {
    id: "mailbox",
    tier: 1,
    for: [],
    paths: [
      box(1138, 600, 1234, 727),
      L([1145, 727], [1145, 874]),
      L([1225, 727], [1225, 862]),
      box(1157, 621, 1231, 636),
    ],
  },
  {
    id: "landscape",
    tier: 3,
    for: [],
    paths: [
      ellipse(282, 882, 72, 58),
      ellipse(1090, 818, 46, 36),
      "M598 588H636L630 637H604Z",
      "M840 588H880L874 637H846Z",
    ],
  },
  // Construction guides
  {
    id: "guides",
    tier: 3,
    for: ["building", "foundation"],
    paths: [
      L([93, 700], [1302, 700]),
      L([93, 662], [93, 712]),
      L([1302, 662], [1302, 712]),
      L([319, 160], [319, 110]),
      L([1227, 210], [1227, 110]),
      L([319, 122], [1227, 122]),
      L([30, 385], [1660, 385]),
    ],
  },
];

// Interior
/** Board lines parallel to a ceiling edge, cut where they leave the top of the image. */
const boards = (a: P, b: P, step: P, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const s: P = [a[0] + step[0] * (i + 1), a[1] + step[1] * (i + 1)];
    const e: P = [b[0] + step[0] * (i + 1), b[1] + step[1] * (i + 1)];
    if (s[1] < 0 && e[1] < 0) return "";
    const t = s[1] < 0 ? -s[1] / (e[1] - s[1]) : e[1] < 0 ? -e[1] / (s[1] - e[1]) : 0;
    const [from, to] = s[1] < 0 ? [mix(s, e, t), e] : e[1] < 0 ? [s, mix(e, s, t)] : [s, e];
    return L([Math.round(from[0]), Math.max(0, from[1])], [Math.round(to[0]), Math.max(0, to[1])]);
  }).filter(Boolean);
const ceilL = boards([451, 62], [116, 255], [-11, -13], 24);
const ceilR = boards([451, 62], [715, 268], [10, -13], 34);
const slats = Array.from({ length: 17 }, (_, i) => 908 + i * 6.5).map((x) =>
  L([Math.round(x), 262], [Math.round(x), 630]),
);

export const interiorPlan: PlanGroup[] = [
  {
    id: "vault",
    tier: 1,
    for: ["walls"],
    label: ["Võlvlagi", 600, 40],
    paths: ["M0 92L116 255L451 62L715 268L1095 0", L([451, 62], [465, 0])],
  },
  { id: "boards", tier: 2, for: ["walls", "details"], paths: [...ceilL, ...ceilR] },
  {
    id: "walls",
    tier: 1,
    for: ["walls", "painting"],
    label: ["Seinad", 160, 420],
    paths: [
      L([116, 255], [116, 600]),
      L([715, 268], [715, 600]),
      L([116, 600], [715, 600]),
      "M0 195L78 275V607L0 627",
      L([40, 236], [40, 615]),
      L([836, 292], [1020, 257]),
      L([1045, 360], [1215, 327]),
    ],
  },
  {
    id: "window",
    tier: 1,
    for: ["walls"],
    paths: [
      box(214, 282, 630, 600),
      L([289, 300], [289, 600]),
      L([568, 300], [568, 600]),
      L([214, 300], [630, 300]),
    ],
  },
  {
    id: "chimney-breast",
    tier: 1,
    for: ["painting", "details"],
    label: ["Kamin", 790, 505],
    paths: ["M715 268L836 292V600", box(744, 522, 838, 614), box(750, 528, 832, 608)],
  },
  {
    id: "slats",
    tier: 2,
    for: ["details"],
    label: ["Liistupaneel", 960, 245],
    paths: [box(902, 257, 1020, 632), ...slats],
  },
  {
    id: "builtin",
    tier: 1,
    for: ["details"],
    paths: [
      "M705 600L960 633L1020 627V700L960 712L705 640Z",
      L([960, 633], [960, 712]),
      L([870, 390], [1000, 390]),
      L([870, 410], [1000, 410]),
      L([872, 472], [1000, 472]),
      L([872, 484], [1000, 484]),
      ...courses([705, 600], [960, 633], [705, 640], [960, 712], 5),
    ],
  },
  {
    id: "doors",
    tier: 2,
    for: ["walls", "details"],
    paths: [
      box(1077, 389, 1125, 604),
      box(1045, 395, 1060, 602),
      box(1142, 382, 1162, 607),
      box(1020, 257, 1045, 605),
    ],
  },
  {
    id: "sliding",
    tier: 1,
    for: ["walls"],
    paths: [
      "M1317 340L1672 270",
      "M1317 630L1672 655",
      L([1317, 340], [1317, 630]),
      L([1402, 315], [1402, 635]),
      L([1575, 297], [1575, 645]),
    ],
  },
  {
    id: "floor",
    tier: 3,
    for: ["walls"],
    paths: [L([1020, 700], [1317, 690]), L([1317, 630], [1317, 690]), L([0, 660], [116, 640])],
  },
];

/** Which drawing groups a service or hover preview emphasises. */
export const planFocus = (id: string | null | undefined, groups: PlanGroup[]) =>
  new Set(
    id
      ? groups
          .filter(
            (g) =>
              (g.for as string[]).includes(id) ||
              (id === "door" && g.id === "entrance") ||
              g.id === id,
          )
          .map((g) => g.id)
      : [],
  );
