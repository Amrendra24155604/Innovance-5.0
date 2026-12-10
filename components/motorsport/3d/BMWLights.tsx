"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getTheatreShowcase } from "../animation/TheatreProject";

interface BMWLightsProps {
  headlightsEnabled: boolean;
  theatreActive: boolean;
}

export function BMWLights({ headlightsEnabled, theatreActive }: BMWLightsProps) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLeftRef = useRef<THREE.SpotLight>(null);
  const rimRightRef = useRef<THREE.SpotLight>(null);
  const headlightLeftRef = useRef<THREE.SpotLight>(null);
  const headlightRightRef = useRef<THREE.SpotLight>(null);
  const tailLightRef = useRef<THREE.PointLight>(null);

  const theatreHeadlightIntensityRef = useRef(42);
  const theatreTaillightIntensityRef = useRef(2.4);

  const leftTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.85, 0.02, 11.5);
    return obj;
  }, []);

  const rightTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(-0.85, 0.02, 11.5);
    return obj;
  }, []);

  // Subscribe to Theatre.js Lighting track when Theatre is active; otherwise use full studio lighting
  useEffect(() => {
    if (!theatreActive) {
      if (ambientRef.current) ambientRef.current.intensity = 0.48;
      if (keyLightRef.current) keyLightRef.current.intensity = 2.8;
      if (rimLeftRef.current) rimLeftRef.current.intensity = 18;
      if (rimRightRef.current) rimRightRef.current.intensity = 14;
      theatreHeadlightIntensityRef.current = 42;
      theatreTaillightIntensityRef.current = 2.4;
      return;
    }

    const { lightingObj } = getTheatreShowcase();
    const apply = (vals: typeof lightingObj.value) => {
      if (ambientRef.current) ambientRef.current.intensity = vals.ambientIntensity;
      if (keyLightRef.current) keyLightRef.current.intensity = vals.keyIntensity;
      if (rimLeftRef.current) rimLeftRef.current.intensity = vals.rimIntensity;
      if (rimRightRef.current) rimRightRef.current.intensity = vals.rimIntensity * 0.8;
      theatreHeadlightIntensityRef.current = vals.headlightIntensity;
      theatreTaillightIntensityRef.current = vals.taillightIntensity;
    };
    apply(lightingObj.value);
    const unsub = lightingObj.onValuesChange(apply);
    return unsub;
  }, [theatreActive]);

  // Subtle natural LED micro-variation without altering vehicle materials
  useFrame((state) => {
    const baseHead = headlightsEnabled ? theatreHeadlightIntensityRef.current : 0;
    const baseTail = headlightsEnabled ? theatreTaillightIntensityRef.current : 0;
    const micro = 1.0 + Math.sin(state.clock.elapsedTime * 2.2) * 0.03;

    if (headlightLeftRef.current) {
      headlightLeftRef.current.intensity = baseHead * micro;
    }
    if (headlightRightRef.current) {
      headlightRightRef.current.intensity = baseHead * micro;
    }
    if (tailLightRef.current) {
      tailLightRef.current.intensity = baseTail * micro;
    }
  });

  return (
    <group name="bmw-lights">
      {/* Neutral studio/track ambient & directional key light (preserves true BMW GLB colours) */}
      <ambientLight ref={ambientRef} intensity={0.42} color="#f4f6fa" />
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 9.0, 4.0]}
        intensity={2.6}
        color="#fffdf8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
      />

      {/* Subtle neutral rim lights for silhouette definition */}
      <spotLight
        ref={rimLeftRef}
        position={[-5.2, 3.6, -4.8]}
        intensity={18}
        angle={0.55}
        penumbra={0.9}
        distance={20}
        color="#eef2f8"
      />
      <spotLight
        ref={rimRightRef}
        position={[5.2, 3.4, 4.6]}
        intensity={14}
        angle={0.55}
        penumbra={0.9}
        distance={20}
        color="#f8faff"
      />

      {/* LED Headlight SpotLights illuminating the asphalt ahead (+Z) */}
      <primitive object={leftTarget} />
      <primitive object={rightTarget} />

      <spotLight
        ref={headlightLeftRef}
        position={[0.74, 0.48, 2.22]}
        target={leftTarget}
        intensity={headlightsEnabled ? 42 : 0}
        distance={22}
        angle={0.4}
        penumbra={0.68}
        decay={1.6}
        color="#f2f7ff"
      />
      <spotLight
        ref={headlightRightRef}
        position={[-0.74, 0.48, 2.22]}
        target={rightTarget}
        intensity={headlightsEnabled ? 42 : 0}
        distance={22}
        angle={0.4}
        penumbra={0.68}
        decay={1.6}
        color="#f2f7ff"
      />

      {/* Restrained volumetric-looking headlight beam cones */}
      {headlightsEnabled &&
        [0.74, -0.74].map((xPos, idx) => (
          <mesh
            key={idx}
            position={[xPos, 0.36, 4.0]}
            rotation={[Math.PI / 2 - 0.06, 0, 0]}
          >
            <cylinderGeometry args={[0.055, 0.62, 3.4, 20, 1, true]} />
            <meshBasicMaterial
              color="#dceaff"
              transparent
              opacity={0.04}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}

      {/* Restrained red rear LED tail-light illumination */}
      <pointLight
        ref={tailLightRef}
        position={[0, 0.56, -2.38]}
        intensity={headlightsEnabled ? 2.4 : 0}
        distance={4.5}
        decay={2}
        color="#ff1a24"
      />
    </group>
  );
}
