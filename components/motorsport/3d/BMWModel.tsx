"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useBMWModel, type BMWSceneReport } from "../hooks/useBMWModel";
import { useWheelAnimation } from "../hooks/useWheelAnimation";
import type { WheelMode } from "../config/sceneConfig";

interface BMWModelProps {
  wheelMode: WheelMode;
  onReportReady?: (report: BMWSceneReport) => void;
}

export function BMWModel({ wheelMode, onReportReady }: BMWModelProps) {
  const carRootRef = useRef<THREE.Group>(null);
  const alignRef = useRef<THREE.Group>(null);
  const { scene, report } = useBMWModel(carRootRef, alignRef);

  useWheelAnimation(carRootRef, scene, wheelMode, 6.5);

  useEffect(() => {
    if (report && onReportReady) {
      onReportReady(report);
    }
  }, [report, onReportReady]);

  return (
    <group ref={carRootRef} name="bmw-m-hybrid-v8-root">
      {/* Rotate 180 deg around Y so BMW front (-Z in GLB) faces +Z and rear faces -Z */}
      <group rotation={[0, Math.PI, 0]}>
        <group ref={alignRef}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}
