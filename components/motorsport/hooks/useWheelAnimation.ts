"use client";

import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WHEEL_NODE_NAMES, type WheelMode } from "../config/sceneConfig";

interface WheelPivotMeta {
  pivotName: string;
  radius: number;
}

/**
 * Physical Wheel Controller:
 * - Builds an independent AxlePivot at the exact world-space center of each wheel's tyre.
 * - Reparents spinning components (_TYRE_, _WHEEL_, _ROTOR_) into the pivot while
 *   keeping _BRAKE_CALIPER_ stationary.
 * - Rotates each wheel around its true axle axis using:
 *     angularVelocity = linearVelocity / wheelRadius
 */
export function useWheelAnimation(
  carRootRef: React.RefObject<THREE.Group | null>,
  scene: THREE.Group,
  mode: WheelMode,
  linearSpeedMps = 6.5
) {
  const wheelMetaRef = useRef<WheelPivotMeta[]>([]);

  useLayoutEffect(() => {
    const metaList: WheelPivotMeta[] = [];

    for (const wName of WHEEL_NODE_NAMES) {
      const wheelGroup = scene.getObjectByName(wName);
      if (!wheelGroup) continue;

      const pivotName = `${wName}_AxlePivot`;
      const existing = wheelGroup.getObjectByName(pivotName);

      if (existing) {
        const box = new THREE.Box3().setFromObject(existing);
        const radius = Math.max(0.2, box.getSize(new THREE.Vector3()).y * 0.5);
        metaList.push({ pivotName, radius });
        continue;
      }

      let tyreMesh: THREE.Object3D | null = null;
      const spinningParts: THREE.Object3D[] = [];

      wheelGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.name.includes("_TYRE_")) {
            tyreMesh = child;
            spinningParts.push(child);
          } else if (
            child.name.includes("_WHEEL_") ||
            child.name.includes("_ROTOR_")
          ) {
            spinningParts.push(child);
          }
        }
      });

      if (!tyreMesh || spinningParts.length === 0) continue;

      // Calculate world-space center of the tyre and convert to wheelGroup local space
      const tyreBox = new THREE.Box3().setFromObject(tyreMesh);
      const worldCenter = tyreBox.getCenter(new THREE.Vector3());
      const tyreSize = tyreBox.getSize(new THREE.Vector3());
      const radius = Math.max(0.2, tyreSize.y * 0.5);
      const localCenter = wheelGroup.worldToLocal(worldCenter.clone());

      // Create independent axle pivot at exact tyre center
      const pivot = new THREE.Group();
      pivot.name = pivotName;
      pivot.position.copy(localCenter);
      wheelGroup.add(pivot);

      // Reparent spinning components preserving world-space transforms
      for (const part of spinningParts) {
        pivot.attach(part);
      }

      metaList.push({ pivotName, radius });
    }

    wheelMetaRef.current = metaList;
  }, [scene]);

  useFrame((_, delta) => {
    if (mode === "stationary" || !carRootRef.current) return;

    const clampedDelta = Math.min(delta, 0.05);

    for (const { pivotName, radius } of wheelMetaRef.current) {
      const pivot = carRootRef.current.getObjectByName(pivotName);
      if (!pivot) continue;

      // Angular velocity = Linear velocity / Wheel radius (or subtle mechanical idle)
      const angularVelocity =
        mode === "idle" ? 0.65 : linearSpeedMps / Math.max(0.2, radius);

      // Forward rolling around local +X axle (car faces -Z in GLB local space)
      pivot.rotation.x -= clampedDelta * angularVelocity;
    }
  });
}
