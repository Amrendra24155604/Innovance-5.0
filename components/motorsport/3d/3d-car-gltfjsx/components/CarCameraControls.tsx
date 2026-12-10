"use client";

import { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";

export type BMWPreviewPreset =
  | "hero"
  | "front"
  | "leftSide"
  | "rightSide"
  | "rear"
  | "top"
  | "frontAero"
  | "wheels"
  | "cockpit"
  | "rearWing";

interface PresetConfig {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const BMW_PREVIEW_PRESETS: Record<BMWPreviewPreset, PresetConfig> = {
  hero: {
    label: "3/4 Front",
    position: [4.6, 1.8, -4.8],
    target: [0, 0.45, 0],
  },
  front: {
    label: "Front",
    position: [0, 0.95, -5.8],
    target: [0, 0.42, -0.3],
  },
  leftSide: {
    label: "Left Side",
    position: [-6.2, 1.0, 0],
    target: [0, 0.45, 0],
  },
  rightSide: {
    label: "Right Side",
    position: [6.2, 1.0, 0],
    target: [0, 0.45, 0],
  },
  rear: {
    label: "Rear",
    position: [-1.5, 1.25, 5.8],
    target: [0, 0.45, 0.3],
  },
  top: {
    label: "Top",
    position: [0.01, 6.8, 0.1],
    target: [0, 0.4, 0],
  },
  frontAero: {
    label: "Front Aero",
    position: [1.9, 0.68, -3.5],
    target: [0, 0.35, -1.8],
  },
  wheels: {
    label: "Wheels",
    position: [-2.6, 0.58, -2.5],
    target: [-0.85, 0.36, -1.5],
  },
  cockpit: {
    label: "Cockpit",
    position: [2.1, 1.55, -1.0],
    target: [0, 0.72, -0.2],
  },
  rearWing: {
    label: "Rear Wing",
    position: [2.3, 1.2, 3.8],
    target: [0, 0.65, 2.0],
  },
};

interface CarCameraControlsProps {
  activePreset: BMWPreviewPreset;
  presetTrigger: number;
  autoRotate: boolean;
}

export default function CarCameraControls({
  activePreset,
  presetTrigger,
  autoRotate,
}: CarCameraControlsProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const tweenRef = useRef<gsap.core.Timeline | null>(null);
  const { camera, size } = useThree();

  const distScale = size.width < 640 ? 1.32 : size.width < 1024 ? 1.12 : 1.0;

  useEffect(() => {
    if (presetTrigger === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    tweenRef.current?.kill();
    const cfg = BMW_PREVIEW_PRESETS[activePreset];

    const tl = gsap.timeline({
      onUpdate: () => controls.update(),
    });

    tl.to(camera.position, {
      x: cfg.position[0] * distScale,
      y: cfg.position[1] * (activePreset === "top" ? distScale : 1),
      z: cfg.position[2] * distScale,
      duration: 1.05,
      ease: "power3.inOut",
    }).to(
      controls.target,
      {
        x: cfg.target[0],
        y: cfg.target[1],
        z: cfg.target[2],
        duration: 1.05,
        ease: "power3.inOut",
      },
      "<"
    );

    tweenRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [activePreset, presetTrigger, camera, distScale]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enableRotate
      rotateSpeed={0.7}
      enableZoom
      zoomSpeed={0.8}
      minDistance={2.2}
      maxDistance={15}
      enablePan={false}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 2 - 0.03}
      autoRotate={autoRotate}
      autoRotateSpeed={0.55}
      target={[0, 0.5, 0]}
      onStart={() => tweenRef.current?.kill()}
    />
  );
}
