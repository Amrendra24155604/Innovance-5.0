"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { F1Materials } from "./useF1Materials";

interface SuspensionAssemblyProps {
  materials: F1Materials;
}

interface StrutProps {
  start: [number, number, number];
  end: [number, number, number];
  radius?: number;
  material: THREE.Material;
  collarMaterial?: THREE.Material;
}

function Strut({
  start,
  end,
  radius = 0.014,
  material,
  collarMaterial,
}: StrutProps) {
  const { mid, length, quaternion } = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(vEnd, vStart);
    const len = dir.length();
    const center = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { mid: center, length: len, quaternion: quat };
  }, [start, end]);

  return (
    <group position={mid} quaternion={quaternion}>
      {/* Aerodynamic carbon-fibre wishbone/pushrod */}
      <mesh material={material} scale={[1, 1, 1.85]} castShadow>
        <cylinderGeometry args={[radius * 0.85, radius, length, 10]} />
      </mesh>
      {/* Anodized blue clevis collar near upright */}
      {collarMaterial && (
        <mesh position={[0, length * 0.36, 0]} material={collarMaterial}>
          <cylinderGeometry args={[radius * 1.25, radius * 1.25, 0.045, 12]} />
        </mesh>
      )}
    </group>
  );
}

export function SuspensionAssembly({ materials }: SuspensionAssemblyProps) {
  const sides = [-1, 1] as const;

  return (
    <group name="suspension-assembly">
      {sides.map((s) => (
        <group key={`front-susp-${s}`}>
          {/* Front Upper Wishbone (front & rear legs) */}
          <Strut
            start={[s * 0.21, 0.44, 1.94]}
            end={[s * 0.72, 0.43, 1.80]}
            radius={0.013}
            material={materials.carbonGloss}
            collarMaterial={materials.blueAccent}
          />
          <Strut
            start={[s * 0.22, 0.43, 1.56]}
            end={[s * 0.72, 0.43, 1.80]}
            radius={0.013}
            material={materials.carbonGloss}
          />

          {/* Front Lower Wishbone (front & rear legs) */}
          <Strut
            start={[s * 0.18, 0.22, 1.98]}
            end={[s * 0.74, 0.26, 1.80]}
            radius={0.015}
            material={materials.carbonMatte}
          />
          <Strut
            start={[s * 0.20, 0.22, 1.52]}
            end={[s * 0.74, 0.26, 1.80]}
            radius={0.015}
            material={materials.carbonMatte}
            collarMaterial={materials.blueAccent}
          />

          {/* Front Pushrod */}
          <Strut
            start={[s * 0.19, 0.50, 1.72]}
            end={[s * 0.71, 0.27, 1.80]}
            radius={0.012}
            material={materials.brushedTitanium}
            collarMaterial={materials.yellowPaint}
          />

          {/* Front Steering Track Rod */}
          <Strut
            start={[s * 0.20, 0.34, 1.86]}
            end={[s * 0.73, 0.35, 1.87]}
            radius={0.01}
            material={materials.brushedTitanium}
          />
        </group>
      ))}

      {sides.map((s) => (
        <group key={`rear-susp-${s}`}>
          {/* Rear Upper Wishbone */}
          <Strut
            start={[s * 0.18, 0.44, -1.52]}
            end={[s * 0.68, 0.44, -1.80]}
            radius={0.014}
            material={materials.carbonGloss}
            collarMaterial={materials.blueAccent}
          />
          <Strut
            start={[s * 0.14, 0.43, -2.02]}
            end={[s * 0.68, 0.44, -1.80]}
            radius={0.014}
            material={materials.carbonGloss}
          />

          {/* Rear Lower Wishbone */}
          <Strut
            start={[s * 0.16, 0.22, -1.48]}
            end={[s * 0.70, 0.26, -1.80]}
            radius={0.016}
            material={materials.carbonMatte}
          />
          <Strut
            start={[s * 0.12, 0.22, -2.05]}
            end={[s * 0.70, 0.26, -1.80]}
            radius={0.016}
            material={materials.carbonMatte}
            collarMaterial={materials.blueAccent}
          />

          {/* Rear Pullrod / Pushrod */}
          <Strut
            start={[s * 0.15, 0.48, -1.72]}
            end={[s * 0.69, 0.28, -1.80]}
            radius={0.013}
            material={materials.brushedTitanium}
            collarMaterial={materials.yellowPaint}
          />

          {/* Rear Drive Half-Shaft */}
          <Strut
            start={[s * 0.14, 0.35, -1.80]}
            end={[s * 0.70, 0.36, -1.80]}
            radius={0.018}
            material={materials.carbonMatte}
          />
        </group>
      ))}
    </group>
  );
}
