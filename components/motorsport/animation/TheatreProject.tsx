"use client";

import { getProject, onChange, type ISheet, type ISheetObject } from "@theatre/core";
import {
  cameraPropsSchema,
  lightingPropsSchema,
  THEATRE_INITIAL_STATE,
} from "../config/theatreConfig";

let projectSingleton: ReturnType<typeof getProject> | null = null;
let sheetSingleton: ISheet | null = null;
let cameraObjSingleton: ISheetObject<typeof cameraPropsSchema> | null = null;
let lightingObjSingleton: ISheetObject<typeof lightingPropsSchema> | null = null;
let studioInitialized = false;

export function getTheatreShowcase() {
  if (!projectSingleton) {
    projectSingleton = getProject("BMW_M_Hybrid_V8", {
      state: THEATRE_INITIAL_STATE,
    });
    sheetSingleton = projectSingleton.sheet("Cinematic_Showcase");
    cameraObjSingleton = sheetSingleton.object("Camera", cameraPropsSchema);
    lightingObjSingleton = sheetSingleton.object(
      "Lighting",
      lightingPropsSchema
    );
  }

  return {
    project: projectSingleton,
    sheet: sheetSingleton!,
    cameraObj: cameraObjSingleton!,
    lightingObj: lightingObjSingleton!,
  };
}

export async function toggleTheatreStudio(open: boolean) {
  if (process.env.NODE_ENV !== "development") return;
  const studioMod = await import("@theatre/studio");
  const studio = studioMod.default;
  if (!studioInitialized) {
    studio.initialize();
    studioInitialized = true;
  }
  if (open) {
    studio.ui.restore();
  } else {
    studio.ui.hide();
  }
}

export { onChange };
