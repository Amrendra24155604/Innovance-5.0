"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { F1Materials } from "./useF1Materials";

interface BodyworkAssemblyProps {
  materials: F1Materials;
}

export function BodyworkAssembly({ materials }: BodyworkAssemblyProps) {
  // 1. Sculpted 10-Station Nose Cone & Front Monocoque (with UV mapping)
  const noseGeo = useMemo(() => {
    const stations = [
      { z: 2.68, w: 0.082, yTop: 0.21, yBot: 0.13 },
      { z: 2.48, w: 0.115, yTop: 0.25, yBot: 0.14 },
      { z: 2.20, w: 0.158, yTop: 0.32, yBot: 0.15 },
      { z: 1.88, w: 0.198, yTop: 0.40, yBot: 0.16 },
      { z: 1.54, w: 0.235, yTop: 0.47, yBot: 0.16 },
      { z: 1.18, w: 0.268, yTop: 0.53, yBot: 0.15 },
      { z: 0.80, w: 0.295, yTop: 0.57, yBot: 0.14 },
      { z: 0.44, w: 0.312, yTop: 0.585, yBot: 0.14 },
      { z: 0.28, w: 0.318, yTop: 0.585, yBot: 0.14 },
    ];

    const radialSegs = 24;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    stations.forEach((st, sIdx) => {
      const cy = (st.yTop + st.yBot) * 0.5;
      const ry = (st.yTop - st.yBot) * 0.5;
      const rx = st.w;
      const v = sIdx / (stations.length - 1);

      for (let r = 0; r <= radialSegs; r++) {
        const u = r / radialSegs;
        // theta from +PI (-X, screen-left) -> +PI/2 (+Y, top) -> 0 (+X, screen-right)
        const theta = Math.PI - u * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        const x = Math.sign(cos) * Math.pow(Math.abs(cos), 0.76) * rx;
        const yFactor =
          sin < 0 ? Math.pow(Math.abs(sin), 0.58) * -1 : Math.pow(sin, 0.84);
        const y = cy + yFactor * ry;

        positions.push(x, y, st.z);
        uvs.push(u, v);
      }
    });

    const ringStride = radialSegs + 1;
    for (let s = 0; s < stations.length - 1; s++) {
      for (let r = 0; r < radialSegs; r++) {
        const a = s * ringStride + r;
        const b = a + ringStride;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 2. Sculpted Cockpit Survival Cell Coaming (replaces boxy cockpit tub)
  const cockpitTubGeo = useMemo(() => {
    const stations = [
      { z: 0.30, w: 0.318, yTop: 0.585, yBot: 0.14 },
      { z: 0.14, w: 0.325, yTop: 0.58, yBot: 0.135 },
      { z: -0.04, w: 0.322, yTop: 0.575, yBot: 0.135 },
      { z: -0.24, w: 0.312, yTop: 0.59, yBot: 0.14 },
    ];

    const radialSegs = 24;
    const positions: number[] = [];
    const indices: number[] = [];

    stations.forEach((st) => {
      const cy = (st.yTop + st.yBot) * 0.5;
      const ry = (st.yTop - st.yBot) * 0.5;
      for (let r = 0; r <= radialSegs; r++) {
        const theta = (r / radialSegs) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        // Flatten top slightly for cockpit opening rim
        const x = Math.sign(cos) * Math.pow(Math.abs(cos), 0.72) * st.w;
        const y = cy + (sin > 0.35 ? 0.35 + (sin - 0.35) * 0.55 : sin) * ry;
        positions.push(x, y, st.z);
      }
    });

    const ringStride = radialSegs + 1;
    for (let s = 0; s < stations.length - 1; s++) {
      for (let r = 0; r < radialSegs; r++) {
        const a = s * ringStride + r;
        const b = a + ringStride;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 3. Sculpted 10-Station Engine Cover & Coke-Bottle Rear Bodywork
  const engineCoverGeo = useMemo(() => {
    const stations = [
      { z: -0.22, w: 0.31, yTop: 0.94, yBot: 0.14 },
      { z: -0.44, w: 0.30, yTop: 0.93, yBot: 0.14 },
      { z: -0.70, w: 0.28, yTop: 0.89, yBot: 0.14 },
      { z: -0.98, w: 0.245, yTop: 0.83, yBot: 0.15 },
      { z: -1.26, w: 0.205, yTop: 0.75, yBot: 0.155 },
      { z: -1.54, w: 0.165, yTop: 0.65, yBot: 0.165 },
      { z: -1.80, w: 0.125, yTop: 0.53, yBot: 0.18 },
      { z: -2.08, w: 0.082, yTop: 0.41, yBot: 0.22 },
    ];

    const radialSegs = 24;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    stations.forEach((st, sIdx) => {
      const cy = (st.yTop + st.yBot) * 0.5;
      const ry = (st.yTop - st.yBot) * 0.5;
      const v = sIdx / (stations.length - 1);
      for (let r = 0; r <= radialSegs; r++) {
        const theta = (r / radialSegs) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        const topTaper = sin > 0 ? 1 - sin * 0.54 : 1;
        const x = cos * st.w * topTaper;
        const y = cy + sin * ry;
        positions.push(x, y, st.z);
        uvs.push(r / radialSegs, v);
      }
    });

    const ringStride = radialSegs + 1;
    for (let s = 0; s < stations.length - 1; s++) {
      for (let r = 0; r < radialSegs; r++) {
        const a = s * ringStride + r;
        const b = a + ringStride;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 4. Sculpted 10-Station Aerodynamic Sidepods (with overbite & deep undercut)
  const createSidepodGeo = (side: number) => {
    const stations = [
      { z: 0.60, xIn: 0.27, xOut: 0.68, yTop: 0.545, yBot: 0.28 },
      { z: 0.44, xIn: 0.27, xOut: 0.75, yTop: 0.56, yBot: 0.19 },
      { z: 0.22, xIn: 0.27, xOut: 0.77, yTop: 0.555, yBot: 0.15 },
      { z: -0.05, xIn: 0.26, xOut: 0.75, yTop: 0.53, yBot: 0.14 },
      { z: -0.35, xIn: 0.25, xOut: 0.70, yTop: 0.49, yBot: 0.14 },
      { z: -0.68, xIn: 0.23, xOut: 0.62, yTop: 0.44, yBot: 0.14 },
      { z: -1.02, xIn: 0.20, xOut: 0.52, yTop: 0.38, yBot: 0.145 },
      { z: -1.34, xIn: 0.17, xOut: 0.40, yTop: 0.32, yBot: 0.15 },
      { z: -1.62, xIn: 0.13, xOut: 0.26, yTop: 0.27, yBot: 0.165 },
    ];

    const radialSegs = 28;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    stations.forEach((st, sIdx) => {
      const cx = side * ((st.xIn + st.xOut) * 0.5);
      const rx = (st.xOut - st.xIn) * 0.5;
      const cy = (st.yTop + st.yBot) * 0.5;
      const ry = (st.yTop - st.yBot) * 0.5;
      const t = sIdx / (stations.length - 1);
      // Left (+X) sidepod: screen-left is front (t=0), screen-right is rear (t=1)
      // Right (-X) sidepod: screen-left is rear (t=1), screen-right is front (t=0)
      const u = side > 0 ? t : 1 - t;

      for (let r = 0; r <= radialSegs; r++) {
        const frac = r / radialSegs;
        // Start at bottom (-PI/2), sweep up outer flank (0 or -PI) to top (+PI/2 or -3PI/2), then back down inner wall
        const theta =
          side > 0
            ? -Math.PI / 2 + frac * Math.PI * 2
            : -Math.PI / 2 - frac * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        const undercut = sin < -0.18 ? 0.78 : 1;
        const x = cx + cos * rx * undercut;
        const y = cy + sin * ry;
        positions.push(x, y, st.z);
        // v = 0 at bottom (-Y), 1 at top (+Y) on outer flank (frac 0..0.5), then back to 0 on inner wall
        const v = frac <= 0.5 ? frac * 2 : (1 - frac) * 2;
        uvs.push(u, v);
      }
    });

    const ringStride = radialSegs + 1;
    for (let s = 0; s < stations.length - 1; s++) {
      for (let r = 0; r < radialSegs; r++) {
        const a = s * ringStride + r;
        const b = a + ringStride;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const leftSidepodGeo = useMemo(() => createSidepodGeo(1), []);
  const rightSidepodGeo = useMemo(() => createSidepodGeo(-1), []);

  // 5. Halo Safety Structure Curves
  const haloHoopGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, 0.58, -0.28),
      new THREE.Vector3(-0.27, 0.72, -0.02),
      new THREE.Vector3(-0.16, 0.74, 0.28),
      new THREE.Vector3(0, 0.72, 0.36),
      new THREE.Vector3(0.16, 0.74, 0.28),
      new THREE.Vector3(0.27, 0.72, -0.02),
      new THREE.Vector3(0.26, 0.58, -0.28),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.028, 14, false);
  }, []);

  const haloPylonGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.56, 0.52),
      new THREE.Vector3(0, 0.65, 0.43),
      new THREE.Vector3(0, 0.72, 0.35),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.024, 12, false);
  }, []);

  // 6. Contoured Shark Fin Dorsal Profile
  const sharkFinGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.55, 0.90);
    s.lineTo(-1.88, 0.80);
    s.lineTo(-2.06, 0.43);
    s.lineTo(-0.55, 0.50);
    s.closePath();

    return new THREE.ExtrudeGeometry(s, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
  }, []);

  // 7. Ground-Effect Carbon Floor Plan Shape
  const floorGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0.95);
    s.lineTo(-0.82, 0.62);
    s.lineTo(-0.84, -1.30);
    s.lineTo(-0.62, -1.68);
    s.lineTo(-0.46, -2.18);
    s.lineTo(0.46, -2.18);
    s.lineTo(0.62, -1.68);
    s.lineTo(0.84, -1.30);
    s.lineTo(0.82, 0.62);
    s.lineTo(0.32, 0.95);
    s.closePath();

    return new THREE.ExtrudeGeometry(s, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
  }, []);

  const sides = [-1, 1] as const;

  return (
    <group name="bodywork-assembly">
      {/* Ground-effect Carbon-Fibre Floor & Venturi Edge */}
      <mesh
        geometry={floorGeo}
        material={materials.carbonMatte}
        position={[0, 0.065, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      />

      {/* Floor Edge Championship Yellow, White Pinstripe & Electric Blue Strakes */}
      {sides.map((s) => (
        <group key={`floor-edge-${s}`}>
          <mesh position={[s * 0.842, 0.068, -0.35]} material={materials.yellowPaint} castShadow>
            <boxGeometry args={[0.02, 0.022, 1.75]} />
          </mesh>
          <mesh position={[s * 0.854, 0.078, -0.35]} material={materials.whitePaint}>
            <boxGeometry args={[0.008, 0.01, 1.72]} />
          </mesh>
          <mesh position={[s * 0.86, 0.09, 0.15]} material={materials.blueAccent}>
            <boxGeometry args={[0.012, 0.014, 0.62]} />
          </mesh>
          {/* Forward Venturi tunnel fence */}
          <mesh
            position={[s * 0.42, 0.12, 0.78]}
            rotation={[0, s * 0.15, 0]}
            material={materials.carbonGloss}
            castShadow
          >
            <boxGeometry args={[0.014, 0.13, 0.34]} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Nose Cone & Front Monocoque with UV-conformed INNOVANCE 5.0 Livery */}
      <mesh
        geometry={noseGeo}
        material={materials.noseLivery}
        castShadow
        receiveShadow
      />

      {/* Nose Cone Tip Cap + Blue Sensor Fin */}
      <mesh position={[0, 0.17, 2.70]} rotation={[Math.PI / 2, 0, 0]} material={materials.redPaint} castShadow>
        <coneGeometry args={[0.082, 0.14, 24]} />
      </mesh>
      <mesh position={[0, 0.31, 2.22]} material={materials.blueAccent}>
        <boxGeometry args={[0.008, 0.05, 0.12]} />
      </mesh>

      {/* Sculpted Cockpit Survival Cell */}
      <mesh geometry={cockpitTubGeo} material={materials.redPaint} castShadow receiveShadow />
      {/* Cockpit dark carbon interior tub */}
      <mesh position={[0, 0.45, 0.02]} material={materials.carbonMatte}>
        <boxGeometry args={[0.45, 0.28, 0.52]} />
      </mesh>
      {/* White + Blue Cockpit Coaming Pinstripes */}
      {sides.map((s) => (
        <group key={`cockpit-trim-${s}`}>
          <mesh position={[s * 0.255, 0.565, 0.02]} material={materials.whitePaint}>
            <boxGeometry args={[0.014, 0.014, 0.56]} />
          </mesh>
          <mesh position={[s * 0.268, 0.558, 0.02]} material={materials.blueAccent}>
            <boxGeometry args={[0.01, 0.01, 0.52]} />
          </mesh>
        </group>
      ))}

      {/* Dark Tinted Aero Windscreen */}
      <mesh position={[0, 0.61, 0.31]} rotation={[-0.55, 0, 0]} material={materials.cockpitGlass}>
        <boxGeometry args={[0.34, 0.09, 0.02]} />
      </mesh>

      {/* Driver Carbon Seat & Headrest Fairing */}
      <mesh position={[0, 0.46, -0.14]} rotation={[-0.38, 0, 0]} material={materials.carbonMatte}>
        <boxGeometry args={[0.34, 0.32, 0.12]} />
      </mesh>
      <mesh position={[0, 0.62, -0.24]} material={materials.redPaint} castShadow>
        <boxGeometry args={[0.38, 0.11, 0.22]} />
      </mesh>

      {/* Subtle INNOVANCE 5.0 Engineering Identity on Headrest */}
      <mesh
        position={[0, 0.68, -0.24]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.decalCockpit}
      >
        <planeGeometry args={[0.34, 0.085]} />
      </mesh>

      {/* F1 Carbon Steering Wheel + OLED Telemetry Screen */}
      <group position={[0, 0.51, 0.14]} rotation={[-0.32, 0, 0]}>
        <mesh material={materials.carbonGloss} castShadow>
          <boxGeometry args={[0.26, 0.14, 0.03]} />
        </mesh>
        {[-0.12, 0.12].map((gx, i) => (
          <mesh key={i} position={[gx, 0, 0.01]} material={materials.darkMesh}>
            <boxGeometry args={[0.032, 0.13, 0.04]} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.017]} material={materials.steeringScreen}>
          <planeGeometry args={[0.14, 0.07]} />
        </mesh>
        <mesh position={[-0.045, -0.038, 0.018]} rotation={[Math.PI / 2, 0, 0]} material={materials.yellowPaint}>
          <cylinderGeometry args={[0.012, 0.012, 0.012, 12]} />
        </mesh>
        <mesh position={[0.045, -0.038, 0.018]} rotation={[Math.PI / 2, 0, 0]} material={materials.blueAccent}>
          <cylinderGeometry args={[0.012, 0.012, 0.012, 12]} />
        </mesh>
      </group>

      {/* Halo Safety Structure with White & Blue Center Spine */}
      <mesh geometry={haloHoopGeo} material={materials.redPaint} castShadow />
      <mesh geometry={haloPylonGeo} material={materials.carbonGloss} castShadow />
      <mesh position={[0, 0.745, 0.34]} material={materials.whitePaint}>
        <boxGeometry args={[0.038, 0.012, 0.12]} />
      </mesh>
      <mesh position={[0, 0.752, 0.34]} material={materials.blueAccent}>
        <boxGeometry args={[0.018, 0.008, 0.10]} />
      </mesh>

      {/* Engine Cover & Coke-Bottle Rear Bodywork with UV-conformed Racing Stripes */}
      <mesh geometry={engineCoverGeo} material={materials.engineCoverLivery} castShadow receiveShadow />

      {/* Independently Oriented Engine Cover Flank Branding (5.0 + IoT Labs) */}
      <mesh
        position={[0.205, 0.53, -1.08]}
        rotation={[0, Math.PI / 2 + 0.14, 0]}
        material={materials.decalEngineCover}
      >
        <planeGeometry args={[0.72, 0.36]} />
      </mesh>
      <mesh
        position={[-0.205, 0.53, -1.08]}
        rotation={[0, -Math.PI / 2 - 0.14, 0]}
        material={materials.decalEngineCover}
      >
        <planeGeometry args={[0.72, 0.36]} />
      </mesh>

      {/* Overhead Engine Airbox Intake + Yellow/White Trim + T-Cam */}
      <group position={[0, 0.90, -0.26]}>
        <mesh material={materials.redPaint} castShadow>
          <boxGeometry args={[0.24, 0.18, 0.22]} />
        </mesh>
        <mesh position={[0, 0.01, 0.112]} material={materials.darkMesh}>
          <boxGeometry args={[0.16, 0.11, 0.01]} />
        </mesh>
        <mesh position={[0, 0.076, 0.114]} material={materials.yellowPaint}>
          <boxGeometry args={[0.22, 0.022, 0.02]} />
        </mesh>
        <mesh position={[0, 0.092, 0.114]} material={materials.whitePaint}>
          <boxGeometry args={[0.22, 0.01, 0.022]} />
        </mesh>
        {/* T-Cam Pod */}
        <mesh position={[0, 0.14, -0.02]} material={materials.carbonGloss} castShadow>
          <boxGeometry args={[0.045, 0.10, 0.09]} />
        </mesh>
        <mesh position={[0, 0.19, -0.02]} material={materials.carbonGloss}>
          <boxGeometry args={[0.26, 0.022, 0.05]} />
        </mesh>
        <mesh position={[0, 0.19, 0.008]} material={materials.blueGlow}>
          <boxGeometry args={[0.08, 0.012, 0.01]} />
        </mesh>
      </group>

      {/* Shark Fin Dorsal Stabilizer + Yellow, White & Blue Racing Stripes */}
      <mesh
        geometry={sharkFinGeo}
        material={materials.redPaint}
        position={[-0.008, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        castShadow
      />
      <mesh position={[0, 0.875, -1.20]} rotation={[-0.08, 0, 0]} material={materials.yellowPaint}>
        <boxGeometry args={[0.022, 0.038, 1.26]} />
      </mesh>
      <mesh position={[0, 0.842, -1.22]} rotation={[-0.08, 0, 0]} material={materials.whitePaint}>
        <boxGeometry args={[0.024, 0.018, 1.22]} />
      </mesh>
      <mesh position={[0, 0.818, -1.24]} rotation={[-0.08, 0, 0]} material={materials.blueAccent}>
        <boxGeometry args={[0.024, 0.012, 1.14]} />
      </mesh>

      {/* Sculpted Sidepods (Left & Right) with UV-conformed INNOVANCE 5.0 + IoT Labs Livery */}
      <mesh geometry={leftSidepodGeo} material={materials.sidepodLeftLivery} castShadow receiveShadow />
      <mesh geometry={rightSidepodGeo} material={materials.sidepodRightLivery} castShadow receiveShadow />

      {/* Hooded Sidepod Cooling Inlets, Louvers, Wing Mirrors & White Aero Accents */}
      {sides.map((s) => (
        <group key={`sidepod-details-${s}`}>
          {/* Cooling inlet dark radiator core */}
          <mesh position={[s * 0.49, 0.41, 0.59]} material={materials.darkMesh}>
            <boxGeometry args={[0.36, 0.20, 0.03]} />
          </mesh>
          {/* Hooded Red Upper Overbite Lip */}
          <mesh position={[s * 0.49, 0.538, 0.62]} material={materials.redPaint} castShadow>
            <boxGeometry args={[0.41, 0.03, 0.14]} />
          </mesh>
          {/* Bright Yellow Leading-Edge Lip + Crisp White Pinstripe */}
          <mesh position={[s * 0.49, 0.52, 0.64]} material={materials.yellowPaint} castShadow>
            <boxGeometry args={[0.42, 0.018, 0.11]} />
          </mesh>
          <mesh position={[s * 0.49, 0.554, 0.62]} material={materials.whitePaint}>
            <boxGeometry args={[0.40, 0.009, 0.12]} />
          </mesh>

          {/* Sculpted Sidepod Shoulder Cooling Gill Louvers */}
          {[-0.25, -0.36, -0.47, -0.58].map((zOff, idx) => (
            <mesh
              key={idx}
              position={[s * 0.44, 0.515 + idx * 0.015, zOff]}
              rotation={[0.14, s * 0.16, 0]}
              material={idx % 2 === 0 ? materials.carbonGloss : materials.whitePaint}
            >
              <boxGeometry args={[0.11, 0.01, 0.035]} />
            </mesh>
          ))}

          {/* Aerodynamic Wing Mirrors with Red, Yellow, White & Blue Livery */}
          <group position={[s * 0.58, 0.62, 0.32]}>
            <mesh position={[-s * 0.06, -0.03, 0]} rotation={[0, 0, s * 0.45]} material={materials.carbonGloss}>
              <boxGeometry args={[0.14, 0.014, 0.032]} />
            </mesh>
            <mesh material={materials.redPaint} castShadow>
              <boxGeometry args={[0.13, 0.055, 0.075]} />
            </mesh>
            <mesh position={[0, 0.028, 0]} material={materials.yellowPaint}>
              <boxGeometry args={[0.12, 0.012, 0.07]} />
            </mesh>
            <mesh position={[0, 0.035, 0]} material={materials.whitePaint}>
              <boxGeometry args={[0.11, 0.007, 0.065]} />
            </mesh>
            <mesh position={[s * 0.05, 0, 0.038]} material={materials.blueAccent}>
              <boxGeometry args={[0.03, 0.04, 0.008]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
