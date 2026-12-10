"use client";

import { useEffect, useRef } from "react";
import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

interface ShowroomEnvironmentProps {
  introKey: number;
}

export function ShowroomEnvironment({ introKey }: ShowroomEnvironmentProps) {
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const redSpotRef = useRef<THREE.SpotLight>(null);
  const yellowSpotRef = useRef<THREE.SpotLight>(null);
  const blueSpotRef = useRef<THREE.SpotLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const ringMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Cinematic opening lighting reveal sequence
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (ambientRef.current) {
        gsap.fromTo(
          ambientRef.current,
          { intensity: 0 },
          { intensity: 0.45, duration: 2.2, ease: "power2.out" }
        );
      }
      if (keyLightRef.current) {
        gsap.fromTo(
          keyLightRef.current,
          { intensity: 0 },
          { intensity: 3.2, duration: 2.4, delay: 0.3, ease: "power2.inOut" }
        );
      }
      if (redSpotRef.current) {
        gsap.fromTo(
          redSpotRef.current,
          { intensity: 0 },
          { intensity: 28, duration: 1.8, delay: 0.5, ease: "power2.out" }
        );
      }
      if (yellowSpotRef.current) {
        gsap.fromTo(
          yellowSpotRef.current,
          { intensity: 0 },
          { intensity: 22, duration: 1.8, delay: 1.1, ease: "power2.out" }
        );
      }
      if (blueSpotRef.current) {
        gsap.fromTo(
          blueSpotRef.current,
          { intensity: 0 },
          { intensity: 18, duration: 1.8, delay: 1.5, ease: "power2.out" }
        );
      }
      if (ringMatRef.current) {
        gsap.fromTo(
          ringMatRef.current,
          { emissiveIntensity: 0 },
          { emissiveIntensity: 1.4, duration: 2.0, delay: 0.6, ease: "power2.out" }
        );
      }
    });

    return () => ctx.revert();
  }, [introKey]);

  // Subtle breathing studio accent pulse
  useFrame((state) => {
    if (ringMatRef.current) {
      ringMatRef.current.emissiveIntensity =
        1.15 + Math.sin(state.clock.elapsedTime * 1.4) * 0.25;
    }
  });

  return (
    <group name="showroom-environment">
      <color attach="background" args={["#050608"]} />
      <fog attach="fog" args={["#050608", 9, 26]} />

      {/* Low ambient fill so dark showroom never washes out the car */}
      <ambientLight ref={ambientRef} intensity={0.45} color="#eef3ff" />

      {/* Main Overhead Key Light with Crisp Shadows */}
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 8.5, 4.0]}
        intensity={3.2}
        color="#fffaf5"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0004}
      />

      {/* Red Accent Rim Light (highlights metallic red bodywork) */}
      <spotLight
        ref={redSpotRef}
        position={[-5.5, 3.8, 3.2]}
        angle={0.55}
        penumbra={0.85}
        intensity={28}
        color="#ff2438"
        distance={16}
        decay={2}
      />

      {/* Yellow Accent Rim Light (highlights front/rear wing & sidepod yellow elements) */}
      <spotLight
        ref={yellowSpotRef}
        position={[5.2, 3.6, -2.8]}
        angle={0.55}
        penumbra={0.85}
        intensity={22}
        color="#ffd43b"
        distance={16}
        decay={2}
      />

      {/* Electric Blue Technical Rim Light (reveals rear diffuser, suspension & silhouette) */}
      <spotLight
        ref={blueSpotRef}
        position={[0.5, 3.2, -5.8]}
        angle={0.6}
        penumbra={0.9}
        intensity={18}
        color="#0095ff"
        distance={16}
        decay={2}
      />

      {/* Studio Reflection Environment (Overhead Softboxes + Colored Rim Strips) */}
      <Environment resolution={256}>
        {/* Primary overhead softbox strip */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#ffffff"
          position={[0, 5.5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[3.8, 9.0, 1]}
        />
        {/* Side overhead highlight strips */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#f8faff"
          position={[4.2, 3.2, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8.5, 0.9, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#f8faff"
          position={[-4.2, 3.2, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[8.5, 0.9, 1]}
        />
        {/* Subtle Red, Yellow & Blue exhibition lightformers */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#ff1e34"
          position={[-4.5, 1.4, 3.5]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[3.5, 0.45, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#ffd000"
          position={[4.5, 1.4, 3.2]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[3.5, 0.4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#0088ff"
          position={[0, 1.6, -5.5]}
          rotation={[0, 0, 0]}
          scale={[4.5, 0.4, 1]}
        />
      </Environment>

      {/* Reflective Dark Showroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <MeshReflectorMaterial
          blur={[320, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={32}
          roughness={0.55}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#080a0e"
          metalness={0.65}
          mirror={0.45}
        />
      </mesh>

      {/* Subtle Exhibition Turntable Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[3.35, 3.38, 96]} />
        <meshStandardMaterial
          ref={ringMatRef}
          color="#c81020"
          emissive="#b80c18"
          emissiveIntensity={1.2}
          roughness={0.3}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[3.52, 3.535, 96]} />
        <meshStandardMaterial
          color="#ffd000"
          emissive="#f5c400"
          emissiveIntensity={0.65}
          roughness={0.3}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[3.66, 3.672, 96]} />
        <meshStandardMaterial
          color="#0088ff"
          emissive="#0077ff"
          emissiveIntensity={0.7}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
