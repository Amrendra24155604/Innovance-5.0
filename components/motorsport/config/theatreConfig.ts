import { types } from "@theatre/core";

export interface TheatreCameraValues {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  fov: number;
}

export interface TheatreLightingValues {
  ambientIntensity: number;
  keyIntensity: number;
  rimIntensity: number;
  headlightIntensity: number;
  taillightIntensity: number;
}

export const cameraPropsSchema = {
  position: types.compound({
    x: types.number(4.8, { range: [-15, 15] }),
    y: types.number(1.55, { range: [0.2, 12] }),
    z: types.number(4.6, { range: [-15, 15] }),
  }),
  target: types.compound({
    x: types.number(0, { range: [-5, 5] }),
    y: types.number(0.42, { range: [-2, 4] }),
    z: types.number(0, { range: [-5, 5] }),
  }),
  fov: types.number(42, { range: [22, 75] }),
};

export const lightingPropsSchema = {
  ambientIntensity: types.number(0.42, { range: [0, 2] }),
  keyIntensity: types.number(2.6, { range: [0, 8] }),
  rimIntensity: types.number(16, { range: [0, 60] }),
  headlightIntensity: types.number(42, { range: [0, 100] }),
  taillightIntensity: types.number(2.4, { range: [0, 10] }),
};

/**
 * Authored 5-Scene Theatre.js 0.4.0 Timeline State (17.0s total):
 * Scene 01 (0.0s - 3.5s): Vehicle Reveal from darkness
 * Scene 02 (3.5s - 6.8s): Front Detail & Headlights
 * Scene 03 (6.8s - 10.2s): Side Profile
 * Scene 04 (10.2s - 13.5s): Rear Detail & Tail Lights
 * Scene 05 (13.5s - 17.0s): Full Three-Quarter Hero Hold
 */
export const THEATRE_INITIAL_STATE = {
  definitionVersion: "0.4.0",
  revisionHistory: [] as string[],
  sheetsById: {
    Cinematic_Showcase: {
      staticOverrides: {
        byObject: {},
      },
      sequence: {
        type: "PositionalSequence" as const,
        length: 17,
        subUnitsPerUnit: 30,
        tracksByObject: {
          Camera: {
            trackIdByPropPath: {
              '["position","x"]': "cam_px",
              '["position","y"]': "cam_py",
              '["position","z"]': "cam_pz",
              '["target","x"]': "cam_tx",
              '["target","y"]': "cam_ty",
              '["target","z"]': "cam_tz",
              '["fov"]': "cam_fov",
            },
            trackData: {
              cam_px: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "cpx0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -2.4 },
                  { id: "cpx1", position: 3.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 1.75 },
                  { id: "cpx2", position: 6.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 6.4 },
                  { id: "cpx3", position: 10.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -2.1 },
                  { id: "cpx4", position: 13.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 4.8 },
                  { id: "cpx5", position: 17.0, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 4.8 },
                ],
              },
              cam_py: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "cpy0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.72 },
                  { id: "cpy1", position: 3.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.78 },
                  { id: "cpy2", position: 6.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.94 },
                  { id: "cpy3", position: 10.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 1.18 },
                  { id: "cpy4", position: 13.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 1.55 },
                  { id: "cpy5", position: 17.0, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 1.55 },
                ],
              },
              cam_pz: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "cpz0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 5.2 },
                  { id: "cpz1", position: 3.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 4.1 },
                  { id: "cpz2", position: 6.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.1 },
                  { id: "cpz3", position: 10.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -4.9 },
                  { id: "cpz4", position: 13.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 4.6 },
                  { id: "cpz5", position: 17.0, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 4.6 },
                ],
              },
              cam_tx: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "ctx0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: "ctx1", position: 3.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.1 },
                  { id: "ctx2", position: 6.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: "ctx3", position: 10.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0 },
                  { id: "ctx4", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 0 },
                ],
              },
              cam_ty: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "cty0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.36 },
                  { id: "cty1", position: 3.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.38 },
                  { id: "cty2", position: 6.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.42 },
                  { id: "cty3", position: 10.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.48 },
                  { id: "cty4", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 0.42 },
                ],
              },
              cam_tz: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "ctz0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.8 },
                  { id: "ctz1", position: 3.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 1.1 },
                  { id: "ctz2", position: 6.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.0 },
                  { id: "ctz3", position: 10.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: -0.9 },
                  { id: "ctz4", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 0.0 },
                ],
              },
              cam_fov: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "cf0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 38 },
                  { id: "cf1", position: 3.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 40 },
                  { id: "cf2", position: 6.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 38 },
                  { id: "cf3", position: 10.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 42 },
                  { id: "cf4", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 42 },
                ],
              },
            },
          },
          Lighting: {
            trackIdByPropPath: {
              '["ambientIntensity"]': "l_amb",
              '["keyIntensity"]': "l_key",
              '["rimIntensity"]': "l_rim",
              '["headlightIntensity"]': "l_head",
              '["taillightIntensity"]': "l_tail",
            },
            trackData: {
              l_amb: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "la0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.28 },
                  { id: "la1", position: 2.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.45 },
                  { id: "la2", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 0.48 },
                ],
              },
              l_key: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "lk0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 1.1 },
                  { id: "lk1", position: 2.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 2.6 },
                  { id: "lk2", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 2.8 },
                ],
              },
              l_rim: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "lr0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 4 },
                  { id: "lr1", position: 2.5, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 18 },
                  { id: "lr2", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 16 },
                ],
              },
              l_head: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "lh0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 8 },
                  { id: "lh1", position: 3.2, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 46 },
                  { id: "lh2", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 42 },
                ],
              },
              l_tail: {
                type: "BasicKeyframedTrack" as const,
                keyframes: [
                  { id: "lt0", position: 0, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 0.8 },
                  { id: "lt1", position: 9.8, connectedRight: true, handles: [0.5, 1, 0.5, 0], value: 3.2 },
                  { id: "lt2", position: 13.5, connectedRight: false, handles: [0.5, 1, 0.5, 0], value: 2.4 },
                ],
              },
            },
          },
        },
      },
    },
  },
};
