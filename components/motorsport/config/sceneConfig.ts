export const BMW_MODEL_URL = "/models/bmw/scene.glb";

export const WHEEL_NODE_NAMES = [
  "wheel_FL",
  "wheel_FR",
  "wheel_BL",
  "wheel_BR",
] as const;

export type WheelNodeName = (typeof WHEEL_NODE_NAMES)[number];

export type WheelMode = "stationary" | "idle" | "driving";

export type CameraPreset =
  | "threeQuarter"
  | "front"
  | "side"
  | "rear"
  | "top";

export interface CameraPresetConfig {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const CAMERA_PRESETS: Record<CameraPreset, CameraPresetConfig> = {
  threeQuarter: {
    label: "3/4 View",
    position: [4.8, 1.55, 4.6],
    target: [0, 0.42, 0],
    fov: 42,
  },
  front: {
    label: "Front",
    position: [0, 0.92, 6.1],
    target: [0, 0.4, 0.2],
    fov: 40,
  },
  side: {
    label: "Side",
    position: [6.8, 0.95, 0],
    target: [0, 0.42, 0],
    fov: 38,
  },
  rear: {
    label: "Rear",
    position: [-2.1, 1.25, -6.2],
    target: [0, 0.45, -0.3],
    fov: 42,
  },
  top: {
    label: "Top",
    position: [0.01, 7.0, 0.1],
    target: [0, 0.4, 0],
    fov: 40,
  },
};

export interface TheatreSceneMarker {
  id: string;
  title: string;
  timeSeconds: number;
}

export const THEATRE_SCENE_MARKERS: TheatreSceneMarker[] = [
  { id: "scene-01", title: "01 Reveal", timeSeconds: 0.0 },
  { id: "scene-02", title: "02 Front Detail", timeSeconds: 3.5 },
  { id: "scene-03", title: "03 Side Profile", timeSeconds: 6.8 },
  { id: "scene-04", title: "04 Rear Detail", timeSeconds: 10.2 },
  { id: "scene-05", title: "05 Full Vehicle", timeSeconds: 13.5 },
];

export const SEQUENCE_DURATION_SECONDS = 17.0;
