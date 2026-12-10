'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function NeonRing({
    radius,
    tube,
    color,
    rotationSpeed = 0,
    opacity = 1,
}: {
    radius: number
    tube: number
    color: string
    rotationSpeed?: number
    opacity?: number
}) {
    const ringRef = useRef<THREE.Mesh>(null)

    useFrame((_, delta) => {
        if (ringRef.current) {
            ringRef.current.rotation.z += rotationSpeed * delta
        }
    })

    return (
        <mesh
            ref={ringRef}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.025, 0]}
        >
            <torusGeometry args={[radius, tube, 12, 160]} />
            <meshBasicMaterial
                color={color}
                transparent
                opacity={opacity}
                toneMapped={false}
            />
        </mesh>
    )
}

export default function CarPlatform() {
    return (
        <group position={[0, -0.12, 0]}>

            {/* Main glossy platform */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0, 0]}
                receiveShadow
            >
                <cylinderGeometry args={[3.4, 3.4, 0.18, 128]} />
                <meshPhysicalMaterial
                    color="#080B12"
                    metalness={0.85}
                    roughness={0.24}
                    clearcoat={1}
                    clearcoatRoughness={0.12}
                />
            </mesh>

            {/* Top display surface */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.092, 0]}
            >
                <circleGeometry args={[3.32, 128]} />
                <meshStandardMaterial
                    color="#101722"
                    metalness={0.7}
                    roughness={0.3}
                />
            </mesh>

            {/* Outer red neon ring */}
            <NeonRing
                radius={3.22}
                tube={0.018}
                color="#FF174D"
                opacity={0.95}
            />

            {/* Inner blue neon ring */}
            <NeonRing
                radius={2.95}
                tube={0.012}
                color="#167BFF"
                rotationSpeed={0.12}
            />

            {/* Fine white accent ring */}
            <NeonRing
                radius={2.72}
                tube={0.006}
                color="#B9D9FF"
                opacity={0.65}
            />

            {/* Lower illuminated rim */}
            <NeonRing
                radius={3.35}
                tube={0.025}
                color="#167BFF"
                opacity={0.8}
            />

            {/* Platform centre details */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.095, 0]}
            >
                <ringGeometry args={[2.35, 2.37, 128]} />
                <meshBasicMaterial
                    color="#253A55"
                    transparent
                    opacity={0.6}
                />
            </mesh>

            {/* Soft platform lighting */}
            <pointLight
                position={[-2, 0.3, 0]}
                color="#FF174D"
                intensity={3}
                distance={5}
            />

            <pointLight
                position={[2, 0.3, 0]}
                color="#167BFF"
                intensity={3}
                distance={5}
            />

        </group>
    )
}