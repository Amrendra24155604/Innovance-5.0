"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { F1Materials } from "./useF1Materials";

interface WheelAssemblyProps {
  position: [number, number, number];
  isLeft: boolean;
  isRear: boolean;
  materials: F1Materials;
  spinSpeed?: number;
}

export function WheelAssembly({
  position,
  isLeft,
  isRear,
  materials,
  spinSpeed = 0.65,
}: WheelAssemblyProps) {
  const spinGroupRef = useRef<THREE.Group>(null);

  const outerRadius = 0.36;
  const rimRadius = 0.228;
  const width = isRear ? 0.405 : 0.305;
  const halfW = width / 2;
  const sideSign = isLeft ? 1 : -1;

  // Sculpted slick tire tread profile (revolved around Y, then rotated to X)
  const tireGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(rimRadius + 0.004, -halfW + 0.012),
      new THREE.Vector2(rimRadius + 0.06, -halfW - 0.006),
      new THREE.Vector2(outerRadius - 0.018, -halfW + 0.008),
      new THREE.Vector2(outerRadius, -halfW + 0.036),
      new THREE.Vector2(outerRadius, halfW - 0.036),
      new THREE.Vector2(outerRadius - 0.018, halfW - 0.008),
      new THREE.Vector2(rimRadius + 0.06, halfW + 0.006),
      new THREE.Vector2(rimRadius + 0.004, halfW - 0.012),
    ];
    return new THREE.LatheGeometry(pts, 56);
  }, [rimRadius, outerRadius, halfW]);

  // Forged deep-dish alloy rim barrel
  const rimBarrelGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(rimRadius - 0.025, -halfW + 0.015),
      new THREE.Vector2(rimRadius, -halfW + 0.01),
      new THREE.Vector2(rimRadius, halfW - 0.01),
      new THREE.Vector2(rimRadius - 0.025, halfW - 0.015),
      new THREE.Vector2(rimRadius - 0.032, 0),
      new THREE.Vector2(rimRadius - 0.025, -halfW + 0.015),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, [rimRadius, halfW]);

  useFrame((_, delta) => {
    if (spinGroupRef.current && spinSpeed !== 0) {
      spinGroupRef.current.rotation.x += delta * spinSpeed;
    }
  });

  const spokeAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );

  return (
    <group position={position}>
      {/* Rotating wheel + tire + rotor group */}
      <group ref={spinGroupRef}>
        {/* Main slick rubber tire */}
        <mesh
          geometry={tireGeo}
          material={materials.tireTread}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
          receiveShadow
        />

        {/* Outer sidewall decal ring with INNOVANCE 5.0 & yellow/blue compound stripe */}
        <mesh
          position={[sideSign * (halfW + 0.002), 0, 0]}
          rotation={[0, sideSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
          material={materials.tireSidewall}
        >
          <ringGeometry args={[rimRadius + 0.005, outerRadius - 0.018, 56]} />
        </mesh>

        {/* Inner sidewall */}
        <mesh
          position={[-sideSign * (halfW + 0.001), 0, 0]}
          rotation={[0, sideSign > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
          material={materials.tireTread}
        >
          <ringGeometry args={[rimRadius + 0.005, outerRadius - 0.018, 48]} />
        </mesh>

        {/* Alloy rim barrel */}
        <mesh
          geometry={rimBarrelGeo}
          material={materials.rimAlloy}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        />

        {/* Yellow aero wheel rim outer lip (30% secondary accent) */}
        <mesh
          position={[sideSign * (halfW - 0.012), 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.yellowPaint}
        >
          <torusGeometry args={[rimRadius - 0.008, 0.013, 14, 48]} />
        </mesh>

        {/* Electric blue inner aero rim ring (10% accent) */}
        <mesh
          position={[sideSign * (halfW - 0.025), 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.blueAccent}
        >
          <torusGeometry args={[rimRadius * 0.62, 0.008, 10, 36]} />
        </mesh>

        {/* 12 sculpted alloy spokes with alternating Red & Yellow motorsport accents */}
        {spokeAngles.map((angle, idx) => (
          <group
            key={idx}
            position={[sideSign * (halfW - 0.04), 0, 0]}
            rotation={[angle, 0, 0]}
          >
            <mesh
              position={[0, rimRadius * 0.48, 0]}
              material={materials.rimAlloy}
              castShadow
            >
              <boxGeometry args={[0.022, rimRadius * 0.88, 0.018]} />
            </mesh>
            <mesh
              position={[sideSign * 0.01, rimRadius * 0.62, 0]}
              material={idx % 2 === 0 ? materials.yellowPaint : materials.redPaint}
            >
              <boxGeometry args={[0.006, rimRadius * 0.34, 0.008]} />
            </mesh>
          </group>
        ))}

        {/* Center-lock hub & anodized electric blue wheel nut + I5 5.0 Cap Emblem */}
        <mesh
          position={[sideSign * (halfW - 0.022), 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.055, 0.068, 0.05, 24]} />
        </mesh>
        <mesh
          position={[sideSign * (halfW + 0.004), 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.blueAccent}
        >
          <cylinderGeometry args={[0.032, 0.038, 0.032, 6]} />
        </mesh>
        <mesh
          position={[sideSign * (halfW + 0.021), 0, 0]}
          rotation={[0, sideSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
          material={materials.wheelCapEmblem}
        >
          <circleGeometry args={[0.03, 24]} />
        </mesh>

        {/* Ventilated carbon-ceramic brake rotor */}
        <mesh
          position={[-sideSign * (halfW * 0.18), 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.brakeRotor}
        >
          <cylinderGeometry args={[0.165, 0.165, 0.024, 36]} />
        </mesh>
      </group>

      {/* Stationary upright, 6-piston brake caliper & carbon cooling duct */}
      <group position={[-sideSign * (halfW * 0.18), 0, 0]}>
        {/* Anodized blue brake caliper */}
        <mesh
          position={[0, 0.09, isRear ? 0.09 : -0.09]}
          rotation={[isRear ? 0.7 : -0.7, 0, 0]}
          material={materials.blueAccent}
          castShadow
        >
          <boxGeometry args={[0.058, 0.075, 0.125]} />
        </mesh>

        {/* Carbon brake cooling scoop on inner side */}
        <mesh
          position={[-sideSign * 0.085, 0.01, 0.02]}
          rotation={[0, sideSign * 0.18, 0]}
          material={materials.carbonMatte}
          castShadow
        >
          <boxGeometry args={[0.045, 0.18, 0.16]} />
        </mesh>
      </group>
    </group>
  );
}
