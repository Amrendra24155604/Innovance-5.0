"use client";

import { useLayoutEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { BMW_MODEL_URL, WHEEL_NODE_NAMES } from "../config/sceneConfig";

export interface WheelInspectionInfo {
  name: string;
  center: [number, number, number];
  radius: number;
  width: number;
}

export interface BMWSceneReport {
  totalNodes: number;
  totalMeshes: number;
  materials: string[];
  dimensions: [number, number, number];
  wheels: WheelInspectionInfo[];
  hasDamageLayer: boolean;
}

/**
 * Loads the exact BMW M Hybrid V8 GLB, hides the DAMAGE layer,
 * normalizes scale to 5.0m LMDh length, levels the 4 tyres onto y = 0,
 * and preserves all original materials & textures untouched.
 */
export function useBMWModel(
  carRootRef: React.RefObject<THREE.Group | null>,
  alignRef: React.RefObject<THREE.Group | null>
) {
  const { scene } = useGLTF(BMW_MODEL_URL);

  useLayoutEffect(() => {
    const root = carRootRef.current;
    const align = alignRef.current;
    if (!root || !align) return;

    // 1. Hide DAMAGE layer so only pristine LOD00 geometry is measured and rendered
    const damageNode = align.getObjectByName("DAMAGE");
    if (damageNode) {
      damageNode.visible = false;
    }

    // 2. Reset align wrapper transforms before measuring raw LOD00 bounds
    align.position.set(0, 0, 0);
    align.rotation.set(0, 0, 0);
    align.scale.set(1, 1, 1);
    scene.updateMatrixWorld(true);

    // Measure only visible LOD00 meshes
    const visibleBox = new THREE.Box3();
    align.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.visible) {
        let p: THREE.Object3D | null = obj;
        let vis = true;
        while (p) {
          if (!p.visible) {
            vis = false;
            break;
          }
          p = p.parent;
        }
        if (vis) {
          visibleBox.expandByObject(obj);
        }
      }
    });

    const rawSize = visibleBox.getSize(new THREE.Vector3());
    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
    if (maxDim > 0) {
      align.scale.setScalar(5.0 / maxDim);
      root.updateMatrixWorld(true);
    }

    // 3. Measure front & rear tyre bottom Y in world space to level all 4 tyres onto y = 0
    const getTyreBottomAndZ = (name: string) => {
      const wg = align.getObjectByName(name);
      if (!wg) return null;
      let tyre: THREE.Object3D | null = null;
      wg.traverse((c) => {
        if (c instanceof THREE.Mesh && c.name.includes("_TYRE_")) tyre = c;
      });
      if (!tyre) return null;
      const b = new THREE.Box3().setFromObject(tyre);
      return { minY: b.min.y, z: b.getCenter(new THREE.Vector3()).z };
    };

    const fl = getTyreBottomAndZ("wheel_FL");
    const bl = getTyreBottomAndZ("wheel_BL");
    if (fl && bl && Math.abs(fl.z - bl.z) > 0.1) {
      // Subtle rake leveling (~0.27 deg) so all 4 tyres contact y = 0 simultaneously
      const pitchAngle = Math.atan2(fl.minY - bl.minY, fl.z - bl.z);
      align.rotation.x = pitchAngle;
      root.updateMatrixWorld(true);
    }

    // 4. Center XZ and place exact tyre contact plane at y = 0.000
    const scaledBox = new THREE.Box3();
    let tyreMinY = Infinity;
    for (const wName of WHEEL_NODE_NAMES) {
      const info = getTyreBottomAndZ(wName);
      if (info && info.minY < tyreMinY) tyreMinY = info.minY;
    }

    align.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.visible) {
        let p: THREE.Object3D | null = obj;
        let vis = true;
        while (p) {
          if (!p.visible) {
            vis = false;
            break;
          }
          p = p.parent;
        }
        if (vis) scaledBox.expandByObject(obj);
      }
    });

    const center = scaledBox.getCenter(new THREE.Vector3());
    const groundOffsetY = Number.isFinite(tyreMinY) ? tyreMinY : scaledBox.min.y;
    // Convert world-space offset into align's parent space (which has rotation.y = Math.PI)
    const worldTargetOffset = new THREE.Vector3(-center.x, -groundOffsetY, -center.z);
    if (align.parent) {
      const parentQuat = align.parent.getWorldQuaternion(new THREE.Quaternion());
      worldTargetOffset.applyQuaternion(parentQuat.invert());
    }
    align.position.copy(worldTargetOffset);
    root.updateMatrixWorld(true);

    align.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }, [carRootRef, alignRef]);

  const report = useMemo<BMWSceneReport>(() => {
    let totalNodes = 0;
    let totalMeshes = 0;
    const matSet = new Set<string>();

    scene.traverse((obj) => {
      totalNodes++;
      if (obj instanceof THREE.Mesh) {
        totalMeshes++;
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m?.name && matSet.add(m.name));
        } else if (obj.material?.name) {
          matSet.add(obj.material.name);
        }
      }
    });

    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const scaleFactor =
      Math.max(size.x, size.y, size.z) > 0
        ? 5.0 / Math.max(size.x, size.y, size.z)
        : 1;

    const wheels: WheelInspectionInfo[] = [];
    for (const wName of WHEEL_NODE_NAMES) {
      const wheelGroup = scene.getObjectByName(wName);
      if (!wheelGroup) continue;
      let tyreMesh: THREE.Object3D | null = null;
      wheelGroup.traverse((c) => {
        if (c instanceof THREE.Mesh && c.name.includes("_TYRE_")) {
          tyreMesh = c;
        }
      });
      if (tyreMesh) {
        const tBox = new THREE.Box3().setFromObject(tyreMesh);
        const tCenter = tBox.getCenter(new THREE.Vector3());
        const tSize = tBox.getSize(new THREE.Vector3());
        wheels.push({
          name: wName,
          center: [
            Number((tCenter.x * scaleFactor).toFixed(3)),
            Number((tCenter.y * scaleFactor).toFixed(3)),
            Number((tCenter.z * scaleFactor).toFixed(3)),
          ],
          radius: Number((tSize.y * 0.5 * scaleFactor).toFixed(3)),
          width: Number((tSize.x * scaleFactor).toFixed(3)),
        });
      }
    }

    return {
      totalNodes,
      totalMeshes,
      materials: Array.from(matSet),
      dimensions: [
        Number((size.x * scaleFactor).toFixed(3)),
        Number((size.y * scaleFactor).toFixed(3)),
        Number((size.z * scaleFactor).toFixed(3)),
      ],
      wheels,
      hasDamageLayer: Boolean(scene.getObjectByName("DAMAGE")),
    };
  }, [scene]);

  return { scene, report };
}

useGLTF.preload(BMW_MODEL_URL);
