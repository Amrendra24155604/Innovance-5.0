"use client";

import { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";

export type CameraPreset =
  | "hero"
  | "leftSide"
  | "rightSide"
  | "rearHero"
  | "top"
  | "innovanceClose"
  | "iotClose"
  | "frontWing";

interface PresetConfig {
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPreset, PresetConfig> = {
  hero: {
    position: [4.2, 1.55, 4.4],
    target: [0, 0.38, 0.05],
  },
  leftSide: {
    position: [5.8, 0.95, 0.0],
    target: [0, 0.38, -0.05],
  },
  rightSide: {
    position: [-5.8, 0.95, 0.0],
    target: [0, 0.38, -0.05],
  },
  rearHero: {
    position: [-3.9, 1.55, -4.2],
    target: [0, 0.42, -0.25],
  },
  top: {
    position: [0.02, 6.4, 0.15],
    target: [0, 0.35, 0],
  },
  innovanceClose: {
    position: [2.25, 0.65, 0.15],
    target: [0.48, 0.38, -0.25],
  },
  iotClose: {
    position: [-2.15, 0.62, -0.55],
    target: [-0.45, 0.36, -0.35],
  },
  frontWing: {
    position: [1.55, 0.65, 3.65],
    target: [0, 0.24, 2.25],
  },
};

interface CameraRigProps {
  activePreset: CameraPreset;
  presetTrigger: number;
  introKey: number;
  autoRotate: boolean;
  onIntroComplete?: () => void;
}

export function CameraRig({
  activePreset,
  presetTrigger,
  introKey,
  autoRotate,
  onIntroComplete,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const tweenRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);
  const { camera, size } = useThree();

  const isMobile = size.width < 640;
  const distScale = isMobile ? 1.32 : size.width < 1024 ? 1.12 : 1.0;

  // Cinematic Opening Sequence
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    tweenRef.current?.kill();

    // Start low near the front-left nose wing in darkness
    camera.position.set(-1.5 * distScale, 0.52, 4.7 * distScale);
    controls.target.set(0, 0.25, 1.6);
    controls.update();

    const tl = gsap.timeline({
      onUpdate: () => {
        controls.update();
      },
      onComplete: () => {
        onIntroComplete?.();
      },
    });

    // Sweep across the nose & sidepod to reveal INNOVANCE 5.0 branding
    tl.to(camera.position, {
      x: 4.8 * distScale,
      y: 1.15,
      z: 1.9 * distScale,
      duration: 2.2,
      ease: "power2.inOut",
    })
      .to(
        controls.target,
        {
          x: 0,
          y: 0.38,
          z: 0.05,
          duration: 2.2,
          ease: "power2.inOut",
        },
        "<"
      )
      // Settle into dramatic three-quarter hero view
      .to(camera.position, {
        x: CAMERA_PRESETS.hero.position[0] * distScale,
        y: CAMERA_PRESETS.hero.position[1],
        z: CAMERA_PRESETS.hero.position[2] * distScale,
        duration: 1.6,
        ease: "power3.out",
      });

    tweenRef.current = tl;

    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introKey]);

  // Smooth Camera Transitions when user clicks a preset or Reset
  useEffect(() => {
    if (presetTrigger === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    tweenRef.current?.kill();

    const cfg = CAMERA_PRESETS[activePreset];
    const tl = gsap.timeline({
      onUpdate: () => {
        controls.update();
      },
    });

    tl.to(camera.position, {
      x: cfg.position[0] * distScale,
      y: cfg.position[1] * (activePreset === "top" ? distScale : 1),
      z: cfg.position[2] * distScale,
      duration: 1.15,
      ease: "power3.inOut",
    }).to(
      controls.target,
      {
        x: cfg.target[0],
        y: cfg.target[1],
        z: cfg.target[2],
        duration: 1.15,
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
      dampingFactor={0.07}
      enablePan={false}
      minDistance={2.5}
      maxDistance={11.5}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 2 - 0.035}
      autoRotate={autoRotate}
      autoRotateSpeed={0.65}
      onStart={() => {
        // Immediately yield control to user if they drag/zoom during a transition
        tweenRef.current?.kill();
      }}
    />
  );
}
