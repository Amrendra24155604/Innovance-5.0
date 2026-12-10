"use client";

import { Environment, Lightformer } from "@react-three/drei";

export function BMWEnvironment() {
  return (
    <>
      <color attach="background" args={["#06070a"]} />
      <fog attach="fog" args={["#06070a", 12, 34]} />

      {/* Neutral white studio reflections so original BMW paint & decals remain true */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#ffffff"
          position={[0, 5.8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[4.0, 9.0, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#ffffff"
          position={[4.5, 3.0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8.0, 0.8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#ffffff"
          position={[-4.5, 3.0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[8.0, 0.8, 1]}
        />
      </Environment>
    </>
  );
}
