import type { FeatureId, SceneId } from "@/lib/house-world";

export const company = {
  name: "MAKE Ehituspartner OÜ",
  description: "Ehitame ja renoveerime kodusid ning hooneid. Vundamendist võtmeteni.",
  image: "/make-media/make-exterior-spatial.webp",
  contact: "https://makeehituspartner.ee/kontakt/",
  people: [
    { name: "Erkki Kulman", tel: "+372 5626 5315" },
    { name: "Artur Mikko", tel: "+372 5982 3424" },
  ],
};

export const constructionServices = [
  "Eramute ehitus vundamendist võtmeteni",
  "Üldehitustööd",
  "Betoonitööd",
  "Katuste ehitus ja renoveerimine",
  "Fassaadide ehitus ja renoveerimine",
] as const;
export const exteriorServices = [
  "Terrasside ja varjualuste ehitus",
  "Tänavakivide paigaldus",
  "Fassaadide ehitus ja renoveerimine",
] as const;
export const interiorServices = ["Sisetööd ja maalritööd"] as const;

export const projects = [
  ["Tootmishoone katuse vahetus Pärnumaal", "tootmishoone-katuse-vahetus-parnumaal", "Pärnumaa"],
  ["Keila-Joa maja rekonstrueerimine", "keila-joa-maja-rekonstrueerimine", "Keila-Joa"],
  ["Tammiste varjualune ja sissesõidutee", "tammiste-varjualune-ja-sissesoidutee", "Tammiste"],
  ["Pärnus maja katuse rekonstrueerimine", "parnus-maja-katuse-rekonstrueerimine", "Pärnu"],
  ["Paarismaja rekonstrueerimine Raekülas", "paarismaja-erkonstrueerimine-raekulas", "Raeküla"],
  ["Kortermaja ehitus Pärnus", "kortermaja-ehitus-parnus", "Pärnu"],
  ["Eametsa eramu ehitus", "eametsa-eramu-ehitus", "Eametsa"],
  ["Sauga eramu ehitus", "sauga-eramu-ehitus", "Sauga"],
  ["Männiku eramu ehitus", "manniku-eramu-ehitus", "Männiku"],
].map(([title, slug, location], index) => ({
  title: title ?? "",
  location: location ?? "",
  url: `https://makeehituspartner.ee/objekt/${slug ?? ""}/`,
  number: String(index + 1).padStart(2, "0"),
}));

export type ServiceFeature = {
  id: FeatureId;
  scene: SceneId;
  title: string;
  label: string;
  description: string;
  services: readonly string[];
  /** One-based project numbers; associations are based only on published project titles. */
  projectNumbers?: number[];
};

export const serviceFeatures: Record<FeatureId, ServiceFeature> = {
  building: {
    id: "building",
    scene: "construction",
    title: "Hoone tervikuna",
    label: "Eramud ja üldehitustööd",
    description:
      "Koordineerime eramu ehitust alates vundamendist kuni siseviimistluseni. Teeme ka üksikuid üldehitustöid.",
    services: [constructionServices[0], constructionServices[1]],
    projectNumbers: [6, 7, 8, 9],
  },
  roof: {
    id: "roof",
    scene: "construction",
    title: "Katus",
    label: "Katuste ehitus ja renoveerimine",
    description:
      "Ehitame uusi katuseid ja renoveerime olemasolevaid. Töö ulatus ning sobiv lahendus selguvad objekti ülevaatusel.",
    services: [constructionServices[3]],
    projectNumbers: [1, 4],
  },
  facade: {
    id: "facade",
    scene: "construction",
    title: "Fassaad",
    label: "Fassaadide ehitus ja renoveerimine",
    description:
      "Fassaadi ehitus ja renoveerimine aitavad hoida hoone väliskihi korras. Täpse töö ulatuse määrame seisukorra järgi.",
    services: [constructionServices[4]],
  },
  foundation: {
    id: "foundation",
    scene: "construction",
    title: "Vundament ja betoon",
    label: "Betoonitööd",
    description:
      "Vundament jääb maa alla. Joonisel näed soklit ja treppi. Betoonitööde mahu hindame objekti ja projekti järgi.",
    services: [constructionServices[2]],
  },
  terrace: {
    id: "terrace",
    scene: "exterior",
    title: "Terrass ja varjualune",
    label: "Terrasside ja varjualuste ehitus",
    description:
      "Ehitame terrasse ja varjualuseid. Valime koos sinuga maja ja aia juurde sobiva suuruse, kuju ning materjalid.",
    services: [exteriorServices[0]],
    projectNumbers: [3],
  },
  paving: {
    id: "paving",
    scene: "exterior",
    title: "Sillutis ja ligipääs",
    label: "Tänavakivide paigaldus",
    description:
      "Paigaldame tänavakive aiateedele ja sissesõitudele. Arvestame maapinna kalde ning tee kasutuskoormusega.",
    services: [exteriorServices[1]],
    projectNumbers: [3],
  },
  "exterior-facade": {
    id: "exterior-facade",
    scene: "exterior",
    title: "Välisviimistlus",
    label: "Fassaadide ehitus ja renoveerimine",
    description:
      "Välisviimistlus seob hoone ja terrassi tervikuks. Renoveerimisel lähtume olemasoleva fassaadi seisukorrast.",
    services: [exteriorServices[2]],
  },
  walls: {
    id: "walls",
    scene: "interior",
    title: "Seinad ja pinnad",
    label: "Siseviimistlus",
    description: "Sisetööd ja maalritööd annavad ruumidele puhta ning läbimõeldud lõpptulemuse.",
    services: interiorServices,
  },
  painting: {
    id: "painting",
    scene: "interior",
    title: "Maalritööd",
    label: "Värvitud pinnad",
    description:
      "Hea maalritöö tulemus algab pinna ettevalmistusest ja lõpeb hoolika, ühtlase viimistlusega.",
    services: interiorServices,
  },
  details: {
    id: "details",
    scene: "interior",
    title: "Arhitektuursed detailid",
    label: "Detailide viimistlus",
    description:
      "Viimistleme seinte, nurkade ja avade ümbruse ning sobitame värvitud pinnad ruumi teiste materjalidega.",
    services: interiorServices,
  },
};

export const sceneFeatures: Partial<Record<SceneId, FeatureId[]>> = {
  construction: ["building", "roof", "facade", "foundation"],
  exterior: ["terrace", "paving", "exterior-facade"],
  interior: ["walls", "painting", "details"],
};
