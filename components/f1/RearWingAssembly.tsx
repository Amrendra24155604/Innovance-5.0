"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { F1Materials } from "./useF1Materials";

interface RearWingAssemblyProps {
  materials: F1Materials;
}

function createRearFoilGeo(
  chord: number,
  thickness: number,
  span: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(chord * 0.3, thickness * 1.15, chord * 0.72, thickness * 0.7, chord, -thickness * 0.12);
  shape.bezierCurveTo(chord * 0.65, -thickness * 0.28, chord * 0.25, -thickness * 0.22, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

export function RearWingAssembly({ materials }: RearWingAssemblyProps) {
  const rainLightRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const mainplaneGeo = useMemo(() => createRearFoilGeo(0.32, 0.042, 0.96), []);
  const drsFlapGeo = useMemo(() => createRearFoilGeo(0.19, 0.026, 0.94), []);
  const beamWingGeo = useMemo(() => createRearFoilGeo(0.20, 0.024, 0.74), []);

  // Contoured modern F1 rear wing endplate
  const endplateGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.48, 0.06);
    s.bezierCurveTo(0.50, 0.28, 0.44, 0.56, 0.34, 0.72);
    s.lineTo(0.02, 0.70);
    s.bezierCurveTo(-0.04, 0.48, -0.02, 0.22, 0, 0);
    s.closePath();

    return new THREE.ExtrudeGeometry(s, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
  }, []);

  useFrame((state) => {
    if (rainLightRef.current) {
      const pulse = 1.4 + Math.sin(state.clock.elapsedTime * 7.5) * 1.1;
      rainLightRef.current.emissiveIntensity = pulse;
    }
  });

  const sides = [-1, 1] as const;

  return (
    <group name="rear-wing-assembly">
      {/* Upper Rear Wing Assembly */}
      <group position={[0, 0.86, -2.30]}>
        {/* Mainplane (Deep Metallic Red) */}
        <mesh
          geometry={mainplaneGeo}
          material={materials.redPaint}
          position={[0, -0.02, 0.04]}
          rotation={[0, Math.PI / 2, -0.26]}
          castShadow
          receiveShadow
        />

        {/* Upper DRS Flap (Vibrant Racing Yellow - 30% secondary) */}
        <mesh
          geometry={drsFlapGeo}
          material={materials.yellowPaint}
          position={[0, 0.11, -0.14]}
          rotation={[0, Math.PI / 2, -0.62]}
          castShadow
          receiveShadow
        />

        {/* INNOVANCE 5.0 Branding on Rear-Facing DRS Flap */}
        <mesh
          position={[0, 0.125, -0.22]}
          rotation={[-0.62, Math.PI, 0]}
          material={materials.decalRearWing}
        >
          <planeGeometry args={[0.82, 0.17]} />
        </mesh>

        {/* INNOVANCE 5.0 Branding on Front-Facing DRS Flap */}
        <mesh
          position={[0, 0.135, -0.075]}
          rotation={[-0.95, 0, 0]}
          material={materials.decalRearWing}
        >
          <planeGeometry args={[0.82, 0.17]} />
        </mesh>

        {/* Dual Swan-Neck Carbon Pylons */}
        {[-0.14, 0.14].map((xPos, i) => (
          <mesh
            key={i}
            position={[xPos, -0.17, 0.12]}
            rotation={[0.35, 0, 0]}
            material={materials.carbonGloss}
            castShadow
          >
            <boxGeometry args={[0.022, 0.42, 0.12]} />
          </mesh>
        ))}

        {/* DRS Actuator Pod (Center) */}
        <mesh
          position={[0, 0.10, -0.03]}
          rotation={[0.25, 0, 0]}
          material={materials.carbonGloss}
          castShadow
        >
          <boxGeometry args={[0.048, 0.065, 0.22]} />
        </mesh>
      </group>

      {/* Rear Wing Endplates */}
      {sides.map((s) => (
        <group key={`rw-endplate-${s}`} position={[s * 0.49, 0.26, -2.52]}>
          <mesh
            geometry={endplateGeo}
            material={materials.carbonGloss}
            rotation={[0, -Math.PI / 2, 0]}
            castShadow
            receiveShadow
          />
          {/* Red outer aero panel on endplate */}
          <mesh position={[s * 0.008, 0.44, 0.22]} material={materials.redPaint}>
            <boxGeometry args={[0.012, 0.34, 0.32]} />
          </mesh>
          {/* IoT Labs Secondary Branding on Rear Wing Endplate */}
          <mesh
            position={[s * 0.016, 0.45, 0.22]}
            rotation={[0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
            material={materials.decalRearEndplate}
          >
            <planeGeometry args={[0.28, 0.28]} />
          </mesh>
          {/* Yellow racing stripe + White pinstripe on endplate */}
          <mesh position={[s * 0.012, 0.64, 0.20]} material={materials.yellowPaint}>
            <boxGeometry args={[0.014, 0.045, 0.34]} />
          </mesh>
          <mesh position={[s * 0.014, 0.612, 0.20]} material={materials.whitePaint}>
            <boxGeometry args={[0.012, 0.012, 0.34]} />
          </mesh>
          {/* Electric Blue aerodynamic louvers (10% accent) */}
          {[0.32, 0.38, 0.44].map((yOff, idx) => (
            <mesh
              key={idx}
              position={[s * 0.016, yOff, 0.11]}
              rotation={[0.35, 0, 0]}
              material={materials.blueAccent}
            >
              <boxGeometry args={[0.012, 0.014, 0.14]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Lower Beam Wing */}
      <mesh
        geometry={beamWingGeo}
        material={materials.carbonMatte}
        position={[0, 0.34, -2.26]}
        rotation={[0, Math.PI / 2, -0.32]}
        castShadow
      />

      {/* Exhaust Tailpipe & Dual Wastegate Pipes */}
      <group position={[0, 0.39, -2.08]} rotation={[Math.PI / 2 - 0.08, 0, 0]}>
        <mesh material={materials.brushedTitanium} castShadow>
          <cylinderGeometry args={[0.052, 0.058, 0.26, 24]} />
        </mesh>
        <mesh position={[0, 0.01, 0]} material={materials.darkMesh}>
          <cylinderGeometry args={[0.042, 0.042, 0.27, 20]} />
        </mesh>
        {[-0.072, 0.072].map((wx, idx) => (
          <mesh
            key={idx}
            position={[wx, -0.02, 0.02]}
            material={materials.brushedTitanium}
          >
            <cylinderGeometry args={[0.018, 0.02, 0.22, 16]} />
          </mesh>
        ))}
      </group>

      {/* Rear Crash Structure + Pulsing FIA Rain Light */}
      <group position={[0, 0.24, -2.32]}>
        <mesh material={materials.carbonMatte} castShadow>
          <boxGeometry args={[0.14, 0.13, 0.36]} />
        </mesh>
        <mesh position={[0, 0, -0.185]}>
          <boxGeometry args={[0.068, 0.078, 0.016]} />
          <primitive object={materials.rainLight} ref={rainLightRef} attach="material" />
        </mesh>
      </group>

      {/* Elaborate Multi-Strake Carbon-Fibre Rear Diffuser */}
      <group position={[0, 0.08, -2.28]}>
        {/* Main diffuser ramp */}
        <mesh rotation={[-0.26, 0, 0]} material={materials.carbonMatte} receiveShadow castShadow>
          <boxGeometry args={[0.92, 0.02, 0.56]} />
        </mesh>
        {/* 5 vertical diffuser strakes */}
        {[-0.38, -0.19, 0, 0.19, 0.38].map((xPos, idx) => (
          <mesh
            key={idx}
            position={[xPos, 0.04, -0.04]}
            rotation={[-0.14, 0, 0]}
            material={idx === 0 || idx === 4 ? materials.yellowPaint : materials.carbonGloss}
            castShadow
          >
            <boxGeometry args={[0.014, 0.12, 0.48]} />
          </mesh>
        ))}
        {/* Electric blue diffuser trailing edge highlight */}
        <mesh position={[0, 0.11, -0.27]} material={materials.blueAccent}>
          <boxGeometry args={[0.88, 0.012, 0.014]} />
        </mesh>
      </group>
    </group>
  );
}
