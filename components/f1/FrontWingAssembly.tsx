"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { F1Materials } from "./useF1Materials";

interface FrontWingAssemblyProps {
  materials: F1Materials;
}

function createWingElementGeo(
  chord: number,
  thickness: number,
  span: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Cambered airfoil profile in XY, extruded along Z (then rotated so span is along X)
  shape.moveTo(0, 0);
  shape.bezierCurveTo(chord * 0.25, thickness * 1.1, chord * 0.7, thickness * 0.65, chord, -thickness * 0.15);
  shape.bezierCurveTo(chord * 0.65, -thickness * 0.35, chord * 0.25, -thickness * 0.3, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

export function FrontWingAssembly({ materials }: FrontWingAssemblyProps) {
  // Multi-element wing geometries (chord, thickness, half-span)
  const mainplaneGeo = useMemo(() => createWingElementGeo(0.24, 0.028, 0.94), []);
  const flap1Geo = useMemo(() => createWingElementGeo(0.15, 0.02, 0.90), []);
  const flap2Geo = useMemo(() => createWingElementGeo(0.12, 0.017, 0.87), []);
  const flap3Geo = useMemo(() => createWingElementGeo(0.095, 0.014, 0.84), []);

  // Contoured front wing endplate
  const endplateGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.46, 0.01);
    s.bezierCurveTo(0.49, 0.16, 0.42, 0.27, 0.24, 0.29);
    s.bezierCurveTo(0.10, 0.29, 0.02, 0.22, 0, 0.08);
    s.closePath();

    return new THREE.ExtrudeGeometry(s, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
  }, []);

  const sides = [-1, 1] as const;

  return (
    <group name="front-wing-assembly" position={[0, 0.085, 2.52]}>
      {/* Central nose-to-wing structural bridge (Red primary) */}
      <mesh position={[0, 0.06, -0.02]} material={materials.redPaint} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.065, 0.28]} />
      </mesh>

      {/* Left & Right Swept Multi-Element Wing Halves */}
      {sides.map((s) => (
        <group
          key={`fw-side-${s}`}
          position={[s * 0.48, 0, 0]}
          rotation={[0, -s * 0.11, s * 0.035]}
        >
          {/* Mainplane (Deep Metallic Red) */}
          <mesh
            geometry={mainplaneGeo}
            material={materials.redPaint}
            position={[0, 0.015, 0.12]}
            rotation={[0, Math.PI / 2, -0.08]}
            castShadow
            receiveShadow
          />

          {/* Flap 1 (Vibrant Racing Yellow - 30% secondary) */}
          <mesh
            geometry={flap1Geo}
            material={materials.yellowPaint}
            position={[0, 0.052, 0.01]}
            rotation={[0, Math.PI / 2, -0.22]}
            castShadow
            receiveShadow
          />

          {/* Flap 2 (Vibrant Racing Yellow) */}
          <mesh
            geometry={flap2Geo}
            material={materials.yellowPaint}
            position={[0, 0.095, -0.09]}
            rotation={[0, Math.PI / 2, -0.36]}
            castShadow
            receiveShadow
          />

          {/* Crisp White Graphic Pinstripe along Flap 2 */}
          <mesh
            position={[0, 0.112, -0.115]}
            rotation={[-0.36, 0, 0]}
            material={materials.whitePaint}
          >
            <boxGeometry args={[0.84, 0.008, 0.014]} />
          </mesh>

          {/* IoT Labs Branding on Front Wing Flap */}
          <mesh
            position={[s * 0.14, 0.118, -0.10]}
            rotation={[-1.12, 0, 0]}
            material={materials.decalFrontWing}
          >
            <planeGeometry args={[0.26, 0.095]} />
          </mesh>

          {/* Flap 3 Upper Gurney Element (Vivid Red) */}
          <mesh
            geometry={flap3Geo}
            material={materials.redPaint}
            position={[0, 0.14, -0.17]}
            rotation={[0, Math.PI / 2, -0.48]}
            castShadow
          />

          {/* Carbon Flap Adjuster Strakes (2 per side) */}
          {[-0.22, 0.16].map((xOff, i) => (
            <mesh
              key={i}
              position={[xOff, 0.085, -0.04]}
              rotation={[0.25, 0, 0]}
              material={materials.carbonGloss}
              castShadow
            >
              <boxGeometry args={[0.008, 0.09, 0.22]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Endplates & Diveplanes */}
      {sides.map((s) => (
        <group key={`fw-endplate-${s}`} position={[s * 0.96, -0.02, -0.20]}>
          {/* Main carbon endplate */}
          <mesh
            geometry={endplateGeo}
            material={materials.carbonGloss}
            rotation={[0, -Math.PI / 2, 0]}
            castShadow
            receiveShadow
          />
          {/* Yellow outer aero trim + White pinstripe on endplate */}
          <mesh position={[s * 0.006, 0.13, 0.21]} material={materials.yellowPaint}>
            <boxGeometry args={[0.012, 0.055, 0.34]} />
          </mesh>
          <mesh position={[s * 0.013, 0.165, 0.21]} material={materials.whitePaint}>
            <boxGeometry args={[0.008, 0.012, 0.34]} />
          </mesh>
          {/* Electric Blue outer diveplane winglet (10% accent) */}
          <mesh
            position={[s * 0.032, 0.17, 0.18]}
            rotation={[0.18, 0, s * 0.25]}
            material={materials.blueAccent}
            castShadow
          >
            <boxGeometry args={[0.055, 0.01, 0.24]} />
          </mesh>
          {/* Lower footplate strake */}
          <mesh
            position={[s * 0.02, 0.012, 0.22]}
            material={materials.carbonMatte}
          >
            <boxGeometry args={[0.04, 0.014, 0.42]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
