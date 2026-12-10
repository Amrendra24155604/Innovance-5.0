"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useF1Materials } from "./useF1Materials";
import { FrontWingAssembly } from "./FrontWingAssembly";
import { BodyworkAssembly } from "./BodyworkAssembly";
import { SuspensionAssembly } from "./SuspensionAssembly";
import { RearWingAssembly } from "./RearWingAssembly";
import { WheelAssembly } from "./WheelAssembly";

interface InnovanceF1CarProps {
  wheelSpin?: boolean;
}

export function InnovanceF1Car({ wheelSpin = true }: InnovanceF1CarProps) {
  const carRef = useRef<THREE.Group>(null);
  const materials = useF1Materials();

  const spinSpeed = wheelSpin ? 0.85 : 0;

  return (
    <group ref={carRef} name="innovance-f1-car" position={[0, 0, 0]}>
      {/* Main Aerodynamic Bodywork, Monocoque, Nose, Sidepods, Cockpit & Halo */}
      <BodyworkAssembly materials={materials} />

      {/* Multi-Element Front Wing */}
      <FrontWingAssembly materials={materials} />

      {/* Double-Wishbone Exposed Suspension */}
      <SuspensionAssembly materials={materials} />

      {/* Rear Wing, Beam Wing, Exhaust & Multi-Strake Diffuser */}
      <RearWingAssembly materials={materials} />

      {/* 4 Massive 18-inch Racing Slick Wheels & Brake Assemblies */}
      <WheelAssembly
        position={[0.82, 0.36, 1.80]}
        isLeft={true}
        isRear={false}
        materials={materials}
        spinSpeed={spinSpeed}
      />
      <WheelAssembly
        position={[-0.82, 0.36, 1.80]}
        isLeft={false}
        isRear={false}
        materials={materials}
        spinSpeed={spinSpeed}
      />
      <WheelAssembly
        position={[0.80, 0.36, -1.80]}
        isLeft={true}
        isRear={true}
        materials={materials}
        spinSpeed={spinSpeed}
      />
      <WheelAssembly
        position={[-0.80, 0.36, -1.80]}
        isLeft={false}
        isRear={true}
        materials={materials}
        spinSpeed={spinSpeed}
      />
    </group>
  );
}
