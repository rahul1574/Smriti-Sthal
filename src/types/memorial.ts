import * as THREE from "three";

export type SceneMode = "day" | "night";

export type CameraPresetKey = "hero" | "front" | "plaques" | "aerial";

export type PlaqueKey = "name1" | "name2" | "photo";

export type FitMode = "cover" | "contain";

export interface PlaqueItemState {
  text: string;
  image: HTMLImageElement | null;
  imagePreviewUrl: string | null;
  fit: FitMode;
  isCursive: boolean;
  width: number;
  height: number;
}

export type PlaqueStateMap = Record<PlaqueKey, PlaqueItemState>;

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
    image: null,
    imagePreviewUrl: null,
    fit: "cover",
    isCursive: true,
    width: 540,
    height: 648,
  },
  name2: {
    text: "Name",
    image: null,
    imagePreviewUrl: null,
    fit: "cover",
    isCursive: true,
    width: 540,
    height: 648,
  },
  photo: {
    text: "photo",
    image: null,
    imagePreviewUrl: null,
    fit: "cover",
    isCursive: false,
    width: 840,
    height: 440,
  },
};

