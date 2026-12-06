import * as THREE from "three";

export type SceneMode = "day" | "sunset" | "overcast" | "monsoon" | "night";

export type CameraPresetKey = "hero" | "front" | "plaques" | "aerial";

export type PlaqueKey = "name1" | "name2" | "photo";

export type FitMode = "cover" | "contain";

export type PlaqueFontKey =
  | "playfair"
  | "great-vibes"
  | "noto-telugu"
  | "noto-devanagari";

export const PLAQUE_FONT_OPTIONS: { key: PlaqueFontKey; label: string }[] = [
  { key: "playfair", label: "Playfair Serif" },
  { key: "great-vibes", label: "Great Vibes Script" },
  { key: "noto-telugu", label: "Noto Telugu (తెలుగు)" },
  { key: "noto-devanagari", label: "Noto Devanagari (हिन्दी)" },
];

export interface OrnamentState {
  garlands: boolean;
  diyas: boolean;
  incense: boolean;
}

export const INITIAL_ORNAMENT_STATE: OrnamentState = {
  garlands: false,
  diyas: false,
  incense: false,
};

export interface PlaqueItemState {
  text: string;
  dates: string;
  epitaph: string;
  font: PlaqueFontKey;
  image: HTMLImageElement | null;
  imagePreviewUrl: string | null;
  fit: FitMode;
  isCursive: boolean;
  width: number;
  height: number;
}

export type PlaqueStateMap = Record<PlaqueKey, PlaqueItemState>;

export type MonumentElementKey =
  | "leftPillar"
  | "leftCrown"
  | "rightPillar"
  | "rightCap"
  | "upperPedestal"
  | "mainPlinth"
  | "baseTrim"
  | "steps"
  | "stepTreads"
  | "bollards"
  | "chains"
  | "plaqueAccent";

export type MonumentColorsMap = Record<MonumentElementKey, string>;

export type MonumentElementGroup = "pillars" | "base" | "accents";

export interface MonumentElementMeta {
  key: MonumentElementKey;
  label: string;
  group: MonumentElementGroup;
  defaultColor: string;
  finish: string;
}

export const DEFAULT_MONUMENT_COLORS: MonumentColorsMap = {
  leftPillar: "#181a1d",
  leftCrown: "#5e6268",
  rightPillar: "#181a1d",
  rightCap: "#5e6268",
  upperPedestal: "#4d5157",
  mainPlinth: "#181a1d",
  baseTrim: "#5e6268",
  steps: "#5e6268",
  stepTreads: "#181a1d",
  bollards: "#38332d",
  chains: "#5c5347",
  plaqueAccent: "#d4a63e",
};

export const MONUMENT_ELEMENT_LIST: MonumentElementMeta[] = [
  {
    key: "leftPillar",
    label: "Left Pillar & Collar",
    group: "pillars",
    defaultColor: DEFAULT_MONUMENT_COLORS.leftPillar,
    finish: "Polished Veined Granite",
  },
  {
    key: "leftCrown",
    label: "Left Pillar Crown",
    group: "pillars",
    defaultColor: DEFAULT_MONUMENT_COLORS.leftCrown,
    finish: "Speckled Grey Granite",
  },
  {
    key: "rightPillar",
    label: "Right Pillar & Collar",
    group: "pillars",
    defaultColor: DEFAULT_MONUMENT_COLORS.rightPillar,
    finish: "Polished Veined Granite",
  },
  {
    key: "rightCap",
    label: "Right Pillar Crown",
    group: "pillars",
    defaultColor: DEFAULT_MONUMENT_COLORS.rightCap,
    finish: "Speckled Grey Granite",
  },
  {
    key: "upperPedestal",
    label: "Center Pedestal",
    group: "base",
    defaultColor: DEFAULT_MONUMENT_COLORS.upperPedestal,
    finish: "Speckled Grey Granite",
  },
  {
    key: "mainPlinth",
    label: "Main Plinth Body",
    group: "base",
    defaultColor: DEFAULT_MONUMENT_COLORS.mainPlinth,
    finish: "Polished Veined Granite",
  },
  {
    key: "baseTrim",
    label: "Base Plinth Trim",
    group: "base",
    defaultColor: DEFAULT_MONUMENT_COLORS.baseTrim,
    finish: "Speckled Grey Granite",
  },
  {
    key: "steps",
    label: "Staircase Risers",
    group: "base",
    defaultColor: DEFAULT_MONUMENT_COLORS.steps,
    finish: "Speckled Grey Granite",
  },
  {
    key: "stepTreads",
    label: "Staircase Treads",
    group: "base",
    defaultColor: DEFAULT_MONUMENT_COLORS.stepTreads,
    finish: "Polished Veined Granite",
  },
  {
    key: "bollards",
    label: "Metal Bollards",
    group: "accents",
    defaultColor: DEFAULT_MONUMENT_COLORS.bollards,
    finish: "Dark Bronze",
  },
  {
    key: "chains",
    label: "Hanging Chains",
    group: "accents",
    defaultColor: DEFAULT_MONUMENT_COLORS.chains,
    finish: "Aged Metal",
  },
  {
    key: "plaqueAccent",
    label: "Plaque Trim & Text",
    group: "accents",
    defaultColor: DEFAULT_MONUMENT_COLORS.plaqueAccent,
    finish: "Metallic Gold",
  },
];

export interface MonumentColorPreset {
  id: string;
  name: string;
  subtitle: string;
  colors: MonumentColorsMap;
}

export const MONUMENT_COLOR_PRESETS: MonumentColorPreset[] = [
  {
    id: "classic-granite",
    name: "Classic Granite",
    subtitle: "Original dark & grey",
    colors: { ...DEFAULT_MONUMENT_COLORS },
  },
  {
    id: "makrana-marble",
    name: "Makrana Marble",
    subtitle: "White stone & brass",
    colors: {
      leftPillar: "#ece8e0",
      leftCrown: "#d5cfc4",
      rightPillar: "#ece8e0",
      rightCap: "#d5cfc4",
      upperPedestal: "#ddd7cc",
      mainPlinth: "#e5e0d6",
      baseTrim: "#c8c1b5",
      steps: "#cfc8bc",
      stepTreads: "#ebe6dd",
      bollards: "#7d633a",
      chains: "#967a4c",
      plaqueAccent: "#c89b3c",
    },
  },
  {
    id: "imperial-red",
    name: "Imperial Red",
    subtitle: "Jhansi ruby granite",
    colors: {
      leftPillar: "#6b2226",
      leftCrown: "#8c4a47",
      rightPillar: "#6b2226",
      rightCap: "#8c4a47",
      upperPedestal: "#7c3c3a",
      mainPlinth: "#5e1d21",
      baseTrim: "#7a403d",
      steps: "#854845",
      stepTreads: "#642024",
      bollards: "#362721",
      chains: "#5c483d",
      plaqueAccent: "#e5be53",
    },
  },
  {
    id: "royal-sandstone",
    name: "Royal Sandstone",
    subtitle: "Warm desert heritage",
    colors: {
      leftPillar: "#b8895a",
      leftCrown: "#9b7049",
      rightPillar: "#b8895a",
      rightCap: "#9b7049",
      upperPedestal: "#c99f72",
      mainPlinth: "#a87b4f",
      baseTrim: "#87613e",
      steps: "#9c724b",
      stepTreads: "#b58658",
      bollards: "#3f352e",
      chains: "#66564a",
      plaqueAccent: "#f0c965",
    },
  },
  {
    id: "emerald-jade",
    name: "Emerald Jade",
    subtitle: "Deep forest green",
    colors: {
      leftPillar: "#1c3b2e",
      leftCrown: "#436355",
      rightPillar: "#1c3b2e",
      rightCap: "#436355",
      upperPedestal: "#335245",
      mainPlinth: "#183327",
      baseTrim: "#3c594c",
      steps: "#436154",
      stepTreads: "#1e3e30",
      bollards: "#6e5a33",
      chains: "#8a7445",
      plaqueAccent: "#ead07c",
    },
  },
  {
    id: "sapphire-pearl",
    name: "Sapphire Pearl",
    subtitle: "Blue slate & pewter",
    colors: {
      leftPillar: "#1d2c42",
      leftCrown: "#4b5c73",
      rightPillar: "#1d2c42",
      rightCap: "#4b5c73",
      upperPedestal: "#3b4b61",
      mainPlinth: "#19263a",
      baseTrim: "#46566b",
      steps: "#4f6075",
      stepTreads: "#1f2f47",
      bollards: "#4e5663",
      chains: "#707a8a",
      plaqueAccent: "#e4c983",
    },
  },
  {
    id: "temple-rose",
    name: "Temple Rose",
    subtitle: "Rose quartz & copper",
    colors: {
      leftPillar: "#8f575a",
      leftCrown: "#a87c7c",
      rightPillar: "#8f575a",
      rightCap: "#a87c7c",
      upperPedestal: "#9e7071",
      mainPlinth: "#804c4f",
      baseTrim: "#996e6e",
      steps: "#a37676",
      stepTreads: "#8c5457",
      bollards: "#6e4131",
      chains: "#8c5845",
      plaqueAccent: "#e8be66",
    },
  },
  {
    id: "obsidian-copper",
    name: "Obsidian Copper",
    subtitle: "Jet black & copper",
    colors: {
      leftPillar: "#111214",
      leftCrown: "#2d3035",
      rightPillar: "#111214",
      rightCap: "#2d3035",
      upperPedestal: "#25282c",
      mainPlinth: "#101113",
      baseTrim: "#2c2f34",
      steps: "#303338",
      stepTreads: "#141518",
      bollards: "#8c4c32",
      chains: "#a45f42",
      plaqueAccent: "#d98b5f",
    },
  },
  {
    id: "ivory-onyx",
    name: "Ivory & Onyx",
    subtitle: "Dual-tone contrast",
    colors: {
      leftPillar: "#1b1d21",
      leftCrown: "#dcd4c5",
      rightPillar: "#1b1d21",
      rightCap: "#dcd4c5",
      upperPedestal: "#e2dacb",
      mainPlinth: "#d6cebe",
      baseTrim: "#3e4147",
      steps: "#cfc6b6",
      stepTreads: "#202226",
      bollards: "#3c3329",
      chains: "#665847",
      plaqueAccent: "#d6a944",
    },
  },
  {
    id: "silver-mist",
    name: "Silver Mist",
    subtitle: "Platinum grey stone",
    colors: {
      leftPillar: "#8e959e",
      leftCrown: "#b2b8c0",
      rightPillar: "#8e959e",
      rightCap: "#b2b8c0",
      upperPedestal: "#a4abb3",
      mainPlinth: "#7e858f",
      baseTrim: "#a8aeb8",
      steps: "#aeb4bd",
      stepTreads: "#858c96",
      bollards: "#545a63",
      chains: "#757c87",
      plaqueAccent: "#e6d8ad",
    },
  },
];

export interface CameraPreset {
  key: CameraPresetKey;
  label: string;
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

export const CAMERA_PRESETS: Record<CameraPresetKey, CameraPreset> = {
  hero: {
    key: "hero",
    label: "Exact Photo Angle",
    pos: new THREE.Vector3(6.85, 3.65, 8.95),
    target: new THREE.Vector3(0.15, 1.82, 0.05),
  },
  front: {
    key: "front",
    label: "Front Elevation",
    pos: new THREE.Vector3(0.0, 3.25, 9.8),
    target: new THREE.Vector3(0.0, 1.95, 0.0),
  },
  plaques: {
    key: "plaques",
    label: "Plaques & Crown",
    pos: new THREE.Vector3(0.35, 3.15, 4.6),
    target: new THREE.Vector3(-0.08, 2.48, 0.1),
  },
  aerial: {
    key: "aerial",
    label: "Village Overview",
    pos: new THREE.Vector3(9.8, 8.8, 10.2),
    target: new THREE.Vector3(0.0, 1.35, 0.0),
  },
};

export const INITIAL_PLAQUE_STATE: PlaqueStateMap = {
  name1: {
    text: "Name",
    dates: "",
    epitaph: "",
    font: "playfair",
    image: null,
    imagePreviewUrl: null,
    fit: "cover",
    isCursive: true,
    width: 540,
    height: 648,
  },
  name2: {
    text: "Name",
    dates: "",
    epitaph: "",
    font: "playfair",
    image: null,
    imagePreviewUrl: null,
    fit: "cover",
    isCursive: true,
    width: 540,
    height: 648,
  },
  photo: {
    text: "photo",
    dates: "",
    epitaph: "",
    font: "playfair",
    image: null,
    imagePreviewUrl: null,
    fit: "cover",
    isCursive: false,
    width: 840,
    height: 440,
  },
};

