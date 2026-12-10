"use client";

import { useEffect, useMemo } from "react";
import { ContactShadows } from "@react-three/drei";
import {
  createAsphaltTextures,
  createTyreMarkTexture,
} from "../utils/trackTextures";

export function BMWTrack() {
  const asphalt = useMemo(() => createAsphaltTextures(), []);
  const primaryMarkTex = useMemo(() => createTyreMarkTexture("primary"), []);
  const wornMarkTex = useMemo(() => createTyreMarkTexture("worn"), []);

  useEffect(() => {
    return () => {
      asphalt.map.dispose();
      asphalt.bumpMap.dispose();
      asphalt.roughnessMap.dispose();
      primaryMarkTex.dispose();
      wornMarkTex.dispose();
    };
  }, [asphalt, primaryMarkTex, wornMarkTex]);

  return (
    <group name="bmw-endurance-track">
      {/* Dark grey fine-aggregate racing asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial
          map={asphalt.map}
          bumpMap={asphalt.bumpMap}
          bumpScale={0.012}
          roughnessMap={asphalt.roughnessMap}
          roughness={0.84}
          metalness={0.08}
          envMapIntensity={0.65}
        />
      </mesh>

      {/* Subtle racing-line rubber buildup */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.002, -4.0]}
        receiveShadow
      >
        <planeGeometry args={[2.5, 22]} />
        <meshStandardMaterial
          map={wornMarkTex}
          transparent
          opacity={0.42}
          roughness={0.72}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Multi-layered organic rubber tyre marks behind rear tyres */}
      {[-0.88, 0.88].map((xPos, idx) => (
        <group key={`track-tyre-marks-${idx}`}>
          <mesh
            rotation={[-Math.PI / 2, 0, idx === 0 ? 0.012 : -0.008]}
            position={[xPos, 0.003, -7.8]}
          >
            <planeGeometry args={[0.42, 13.5]} />
            <meshStandardMaterial
              map={primaryMarkTex}
              transparent
              opacity={0.85}
              roughness={0.68}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>

          <mesh
            rotation={[-Math.PI / 2, 0, idx === 0 ? -0.016 : 0.018]}
            position={[xPos + (idx === 0 ? 0.08 : -0.07), 0.004, -9.2]}
          >
            <planeGeometry args={[0.52, 15.0]} />
            <meshStandardMaterial
              map={wornMarkTex}
              transparent
              opacity={0.65}
              roughness={0.74}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-3}
            />
          </mesh>
        </group>
      ))}

      {/* Soft contact shadows beneath all four tyres */}
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.72}
        scale={10}
        blur={1.8}
        far={2.5}
      />
    </group>
  );
}
