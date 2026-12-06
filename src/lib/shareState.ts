import {
  DEFAULT_MONUMENT_COLORS,
  INITIAL_ORNAMENT_STATE,
  INITIAL_PLAQUE_STATE,
  type CameraPresetKey,
  type FitMode,
  type MonumentColorsMap,
  type OrnamentState,
  type PlaqueFontKey,
  type PlaqueKey,
  type PlaqueStateMap,
  type SceneMode,
} from "@/types/memorial";

const STORAGE_KEY = "smriti-sthal-design-v1";
const VALID_MOODS: SceneMode[] = [
  "day",
  "sunset",
  "overcast",
  "monsoon",
  "night",
];
const VALID_CAMS: CameraPresetKey[] = ["hero", "front", "plaques", "aerial"];
const VALID_FONTS: PlaqueFontKey[] = [
  "playfair",
  "great-vibes",
  "noto-telugu",
  "noto-devanagari",
];

interface SerializedPlaque {
  t?: string;
  d?: string;
  e?: string;
  f?: PlaqueFontKey;
  fit?: FitMode;
}

export interface SerializedDesign {
  v: 1;
  m?: SceneMode;
  sa?: number;
  c?: CameraPresetKey;
  o?: Partial<OrnamentState>;
  ec?: Partial<MonumentColorsMap>;
  p?: Partial<Record<PlaqueKey, SerializedPlaque>>;
}

export interface DecodedDesign {
  mood: SceneMode;
  sunAngle: number;
  camera: CameraPresetKey;
  ornaments: OrnamentState;
  elementColors: MonumentColorsMap;
  plaques: PlaqueStateMap;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function serializeDesign(input: {
  mood: SceneMode;
  sunAngle: number;
  camera: CameraPresetKey;
  ornaments: OrnamentState;
  elementColors: MonumentColorsMap;
  plaques: PlaqueStateMap;
}): SerializedDesign {
  const changedColors: Partial<MonumentColorsMap> = {};
  (Object.keys(DEFAULT_MONUMENT_COLORS) as (keyof MonumentColorsMap)[]).forEach(
    (k) => {
      if (
        input.elementColors[k].toLowerCase() !==
        DEFAULT_MONUMENT_COLORS[k].toLowerCase()
      ) {
        changedColors[k] = input.elementColors[k];
      }
    }
  );

  const serializePlaque = (key: PlaqueKey): SerializedPlaque => ({
    t: input.plaques[key].text,
    d: input.plaques[key].dates,
    e: input.plaques[key].epitaph,
    f: input.plaques[key].font,
    fit: input.plaques[key].fit,
  });

  return {
    v: 1,
    m: input.mood,
    sa: input.sunAngle,
    c: input.camera,
    o: input.ornaments,
    ec: Object.keys(changedColors).length > 0 ? changedColors : undefined,
    p: {
      name1: serializePlaque("name1"),
      name2: serializePlaque("name2"),
      photo: serializePlaque("photo"),
    },
  };
}

export function decodeDesignObject(raw: unknown): DecodedDesign | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as SerializedDesign;
  if (obj.v !== 1) return null;

  const mood: SceneMode = VALID_MOODS.includes(obj.m as SceneMode)
    ? (obj.m as SceneMode)
    : "day";

  const sunAngle =
    typeof obj.sa === "number" && obj.sa >= 10 && obj.sa <= 170
      ? obj.sa
      : 48;

  const camera: CameraPresetKey = VALID_CAMS.includes(obj.c as CameraPresetKey)
    ? (obj.c as CameraPresetKey)
    : "hero";

  const ornaments: OrnamentState = {
    garlands: Boolean(obj.o?.garlands ?? INITIAL_ORNAMENT_STATE.garlands),
    diyas: Boolean(obj.o?.diyas ?? INITIAL_ORNAMENT_STATE.diyas),
    incense: Boolean(obj.o?.incense ?? INITIAL_ORNAMENT_STATE.incense),
  };

  const elementColors: MonumentColorsMap = { ...DEFAULT_MONUMENT_COLORS };
  if (obj.ec && typeof obj.ec === "object") {
    (Object.keys(DEFAULT_MONUMENT_COLORS) as (keyof MonumentColorsMap)[]).forEach(
      (k) => {
        const val = obj.ec?.[k];
        if (typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val)) {
          elementColors[k] = val;
        }
      }
    );
  }

  const mergePlaque = (key: PlaqueKey) => {
    const base = INITIAL_PLAQUE_STATE[key];
    const src = obj.p?.[key];
    return {
      ...base,
      text: typeof src?.t === "string" ? src.t.slice(0, 48) : base.text,
      dates: typeof src?.d === "string" ? src.d.slice(0, 32) : base.dates,
      epitaph: typeof src?.e === "string" ? src.e.slice(0, 64) : base.epitaph,
      font: VALID_FONTS.includes(src?.f as PlaqueFontKey)
        ? (src?.f as PlaqueFontKey)
        : base.font,
      fit: src?.fit === "contain" || src?.fit === "cover" ? src.fit : base.fit,
    };
  };

  return {
    mood,
    sunAngle,
    camera,
    ornaments,
    elementColors,
    plaques: {
      name1: mergePlaque("name1"),
      name2: mergePlaque("name2"),
      photo: mergePlaque("photo"),
    },
  };
}

export function encodeDesignToUrlParam(design: SerializedDesign): string {
  return toBase64Url(JSON.stringify(design));
}

export function decodeDesignFromUrlParam(param: string): DecodedDesign | null {
  try {
    const json = fromBase64Url(param);
    return decodeDesignObject(JSON.parse(json));
  } catch {
    return null;
  }
}

export function saveDesignToLocalStorage(design: SerializedDesign): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(design));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function loadDesignFromLocalStorage(): DecodedDesign | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return decodeDesignObject(JSON.parse(raw));
  } catch {
    return null;
  }
}
