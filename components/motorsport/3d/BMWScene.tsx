"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { BMWEnvironment } from "./BMWEnvironment";
import { BMWLights } from "./BMWLights";
import { BMWTrack } from "./BMWTrack";
import { BMWModel } from "./BMWModel";
import { BMWCamera } from "./BMWCamera";
import { BMWErrorBoundary, BMWLoadingOverlay } from "./BMWLoader";
import type { CameraPreset, WheelMode } from "../config/sceneConfig";
import type { BMWSceneReport } from "../hooks/useBMWModel";

interface BMWSceneProps {
  wheelMode: WheelMode;
  headlightsEnabled: boolean;
  theatreActive: boolean;
  activePreset: CameraPreset;
  presetTrigger: number;
  autoRotate: boolean;
  onUserOrbitStart: () => void;
  onReportReady?: (report: BMWSceneReport) => void;
}

export function BMWScene({
  wheelMode,
  headlightsEnabled,
  theatreActive,
  activePreset,
  presetTrigger,
  autoRotate,
  onUserOrbitStart,
  onReportReady,
}: BMWSceneProps) {
  return (
    <div className="relative h-full w-full">
      <BMWLoadingOverlay />
      <BMWErrorBoundary>
        <Canvas
          shadows="percentage"
          dpr={[1, 1.5]}
          camera={{ position: [-2.4, 0.72, 5.2], fov: 38, near: 0.1, far: 70 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onPointerDown={() => {
            if (theatreActive) onUserOrbitStart();
          }}
        >
          <BMWEnvironment />
          <BMWLights
            headlightsEnabled={headlightsEnabled}
            theatreActive={theatreActive}
          />

          <Suspense fallback={null}>
            <BMWTrack />
            <BMWModel wheelMode={wheelMode} onReportReady={onReportReady} />
            <BMWCamera
              theatreActive={theatreActive}
              activePreset={activePreset}
              presetTrigger={presetTrigger}
              autoRotate={autoRotate}
              onUserOrbitStart={onUserOrbitStart}
            />
            <Preload all />
          </Suspense>
        </Canvas>
      </BMWErrorBoundary>
    </div>
  );
}
