"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBrakeRotorTexture,
  createBrandDecalTexture,
  createCarbonFiberTextures,
  createEngineCoverLiveryTexture,
  createNoseLiveryTexture,
  createSidepodLiveryTexture,
  createSteeringWheelScreenTexture,
  createTireSidewallTexture,
  createTireTreadTexture,
  createWheelCapEmblemTexture,
} from "@/lib/f1Textures";

export interface F1Materials {
  redPaint: THREE.MeshPhysicalMaterial;
  yellowPaint: THREE.MeshPhysicalMaterial;
  whitePaint: THREE.MeshPhysicalMaterial;
  blueAccent: THREE.MeshPhysicalMaterial;
  blueGlow: THREE.MeshStandardMaterial;
  carbonGloss: THREE.MeshPhysicalMaterial;
  carbonMatte: THREE.MeshStandardMaterial;
  tireTread: THREE.MeshStandardMaterial;
  tireSidewall: THREE.MeshStandardMaterial;
  rimAlloy: THREE.MeshStandardMaterial;
  brushedTitanium: THREE.MeshStandardMaterial;
  brakeRotor: THREE.MeshStandardMaterial;
  cockpitGlass: THREE.MeshPhysicalMaterial;
  darkMesh: THREE.MeshStandardMaterial;
  rainLight: THREE.MeshStandardMaterial;
  steeringScreen: THREE.MeshBasicMaterial;
  noseLivery: THREE.MeshPhysicalMaterial;
  engineCoverLivery: THREE.MeshPhysicalMaterial;
  sidepodLeftLivery: THREE.MeshPhysicalMaterial;
  sidepodRightLivery: THREE.MeshPhysicalMaterial;
  wheelCapEmblem: THREE.MeshPhysicalMaterial;
  decalRearWing: THREE.MeshStandardMaterial;
  decalRearEndplate: THREE.MeshStandardMaterial;
  decalFrontWing: THREE.MeshStandardMaterial;
  decalEngineCover: THREE.MeshStandardMaterial;
  decalCockpit: THREE.MeshStandardMaterial;
}

export function useF1Materials(): F1Materials {
  const bundle = useMemo(() => {
    const carbonTex = createCarbonFiberTextures();
    const tireTreadTex = createTireTreadTexture();
    const tireSidewallTex = createTireSidewallTexture();
    const brakeRotorTex = createBrakeRotorTexture();
    const noseLiveryTex = createNoseLiveryTexture();
    const engineCoverLiveryTex = createEngineCoverLiveryTexture();
    const sidepodLeftTex = createSidepodLiveryTexture("left");
    const sidepodRightTex = createSidepodLiveryTexture("right");
    const wheelCapTex = createWheelCapEmblemTexture();
    const rearWingDecalTex = createBrandDecalTexture("rearWing");
    const rearEndplateDecalTex = createBrandDecalTexture("rearEndplate");
    const frontWingDecalTex = createBrandDecalTexture("frontWing");
    const engineCoverDecalTex = createBrandDecalTexture("engineCover");
    const cockpitDecalTex = createBrandDecalTexture("cockpit");
    const steeringTex = createSteeringWheelScreenTexture();

    // 60% PRIMARY: Vivid Ferrari-inspired Scarlet Racing Red (vibrant, glossy clearcoat)
    const redPaint = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e10600"),
      metalness: 0.36,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.85,
    });

    // 30% SECONDARY: Bright Championship Yellow
    const yellowPaint = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffd400"),
      metalness: 0.22,
      roughness: 0.17,
      clearcoat: 0.95,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.65,
    });

    // Crisp Glossy White Racing Stripes & Pinstripes
    const whitePaint = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f8fafc"),
      metalness: 0.1,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.4,
    });

    // 10% ACCENT: Vibrant Electric Blue
    const blueAccent = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#0088ff"),
      metalness: 0.65,
      roughness: 0.15,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.8,
    });

    const blueGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#00aaff"),
      emissive: new THREE.Color("#0088ff"),
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.2,
    });

    // Glossy clearcoated carbon fibre
    const carbonGloss = new THREE.MeshPhysicalMaterial({
      map: carbonTex.map,
      bumpMap: carbonTex.bumpMap,
      bumpScale: 0.004,
      metalness: 0.32,
      roughness: 0.28,
      clearcoat: 0.82,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.3,
    });

    // Matte structural carbon fibre
    const carbonMatte = new THREE.MeshStandardMaterial({
      map: carbonTex.map,
      bumpMap: carbonTex.bumpMap,
      bumpScale: 0.006,
      metalness: 0.18,
      roughness: 0.56,
      envMapIntensity: 0.9,
    });

    const tireTread = new THREE.MeshStandardMaterial({
      map: tireTreadTex,
      roughness: 0.8,
      metalness: 0.04,
      envMapIntensity: 0.5,
    });

    const tireSidewall = new THREE.MeshStandardMaterial({
      map: tireSidewallTex,
      roughness: 0.7,
      metalness: 0.08,
      envMapIntensity: 0.65,
    });

    const rimAlloy = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1f232c"),
      metalness: 0.9,
      roughness: 0.2,
      envMapIntensity: 1.5,
    });

    // Brushed Aluminium / Titanium
    const brushedTitanium = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#c0cad6"),
      metalness: 0.94,
      roughness: 0.2,
      envMapIntensity: 1.6,
    });

    const brakeRotor = new THREE.MeshStandardMaterial({
      map: brakeRotorTex,
      metalness: 0.78,
      roughness: 0.34,
      envMapIntensity: 1.2,
    });

    const cockpitGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#080c12"),
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.55,
      transparent: true,
      opacity: 0.88,
      ior: 1.5,
      clearcoat: 1.0,
      envMapIntensity: 1.8,
    });

    const darkMesh = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0b0d11"),
      roughness: 0.85,
      metalness: 0.2,
    });

    const rainLight = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ff1a24"),
      emissive: new THREE.Color("#ff0018"),
      emissiveIntensity: 2.1,
      roughness: 0.2,
    });

    const steeringScreen = new THREE.MeshBasicMaterial({
      map: steeringTex,
    });

    const makeLiveryPaint = (tex: THREE.CanvasTexture) =>
      new THREE.MeshPhysicalMaterial({
        map: tex,
        metalness: 0.34,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.85,
      });

    const noseLivery = makeLiveryPaint(noseLiveryTex);
    const engineCoverLivery = makeLiveryPaint(engineCoverLiveryTex);
    const sidepodLeftLivery = makeLiveryPaint(sidepodLeftTex);
    const sidepodRightLivery = makeLiveryPaint(sidepodRightTex);

    const wheelCapEmblem = new THREE.MeshPhysicalMaterial({
      map: wheelCapTex,
      metalness: 0.48,
      roughness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.5,
    });

    const makeDecalMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        roughness: 0.2,
        metalness: 0.18,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });

    const decalRearWing = makeDecalMat(rearWingDecalTex);
    const decalRearEndplate = makeDecalMat(rearEndplateDecalTex);
    const decalFrontWing = makeDecalMat(frontWingDecalTex);
    const decalEngineCover = makeDecalMat(engineCoverDecalTex);
    const decalCockpit = makeDecalMat(cockpitDecalTex);

    const textures = [
      carbonTex.map,
      carbonTex.bumpMap,
      tireTreadTex,
      tireSidewallTex,
      brakeRotorTex,
      noseLiveryTex,
      engineCoverLiveryTex,
      sidepodLeftTex,
      sidepodRightTex,
      wheelCapTex,
      rearWingDecalTex,
      rearEndplateDecalTex,
      frontWingDecalTex,
      engineCoverDecalTex,
      cockpitDecalTex,
      steeringTex,
    ];

    const materials: F1Materials = {
      redPaint,
      yellowPaint,
      whitePaint,
      blueAccent,
      blueGlow,
      carbonGloss,
      carbonMatte,
      tireTread,
      tireSidewall,
      rimAlloy,
      brushedTitanium,
      brakeRotor,
      cockpitGlass,
      darkMesh,
      rainLight,
      steeringScreen,
      noseLivery,
      engineCoverLivery,
      sidepodLeftLivery,
      sidepodRightLivery,
      wheelCapEmblem,
      decalRearWing,
      decalRearEndplate,
      decalFrontWing,
      decalEngineCover,
      decalCockpit,
    };

    return { materials, textures };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(bundle.materials).forEach((m) => m.dispose());
      bundle.textures.forEach((t) => t.dispose());
    };
  }, [bundle]);

  return bundle.materials;
}
