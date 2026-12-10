"use client";

import { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import gsap from "gsap";
import { CAMERA_PRESETS, type CameraPreset } from "../config/sceneConfig";
import { getTheatreShowcase } from "../animation/TheatreProject";
import type { TheatreCameraValues } from "../config/theatreConfig";

interface BMWCameraProps {
  theatreActive: boolean;
  activePreset: CameraPreset;
  presetTrigger: number;
  autoRotate: boolean;
  onUserOrbitStart: () => void;
}

export function BMWCamera({
  theatreActive,
  activePreset,
  presetTrigger,
  autoRotate,
  onUserOrbitStart,
}: BMWCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const tweenRef = useRef<gsap.core.Timeline | null>(null);
  const theatreValsRef = useRef<TheatreCameraValues | null>(null);
  const { camera, size } = useThree();

  const distScale = size.width < 640 ? 1.38 : size.width < 1024 ? 1.15 : 1.0;

  // Owner 1: Subscribe to Theatre.js Cinematic Sequence values
  useEffect(() => {
    if (!theatreActive) return;
    tweenRef.current?.kill();

    const { cameraObj } = getTheatreShowcase();
    theatreValsRef.current = cameraObj.value;
    const unsub = cameraObj.onValuesChange((vals) => {
      theatreValsRef.current = vals;
    });
    return unsub;
  }, [theatreActive]);

  // Apply Theatre.js camera transform inside useFrame when Theatre owns the camera
  useFrame((state) => {
    if (!theatreActive || !theatreValsRef.current) return;
    const vals = theatreValsRef.current;
    state.camera.position.set(
      vals.position.x * distScale,
      vals.position.y * (vals.position.y > 5 ? distScale : 1),
      vals.position.z * distScale
    );
    state.camera.lookAt(vals.target.x, vals.target.y, vals.target.z);

    if (state.camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(state.camera.fov - vals.fov) > 0.01) {
        state.camera.fov = vals.fov;
        state.camera.updateProjectionMatrix();
      }
    }

    if (controlsRef.current) {
      controlsRef.current.target.set(
        vals.target.x,
        vals.target.y,
        vals.target.z
      );
      controlsRef.current.update();
    }
  });

  // Owner 2: Manual Orbit + GSAP Preset Transitions (when theatreActive === false)
  useEffect(() => {
    if (theatreActive || presetTrigger === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    tweenRef.current?.kill();
    const cfg = CAMERA_PRESETS[activePreset];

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

    if (camera instanceof THREE.PerspectiveCamera) {
      tl.to(
        camera,
        {
          fov: cfg.fov,
          duration: 1.05,
          ease: "power3.inOut",
          onUpdate: () => camera.updateProjectionMatrix(),
        },
        "<"
      );
    }

    tweenRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [theatreActive, activePreset, presetTrigger, camera, distScale]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!theatreActive}
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={2.6}
      maxDistance={14}
      maxPolarAngle={Math.PI / 2 - 0.03}
      autoRotate={!theatreActive && autoRotate}
      autoRotateSpeed={0.5}
      onStart={() => {
        tweenRef.current?.kill();
        onUserOrbitStart();
      }}
    />
  );
}
