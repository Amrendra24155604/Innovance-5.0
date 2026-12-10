'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function createGlowTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512

    const ctx = canvas.getContext('2d')!

    const gradient = ctx.createRadialGradient(
        256, 256, 10,
        256, 256, 250
    )

    gradient.addColorStop(0, 'rgba(255,255,255,0.85)')
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.5)')
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.18)')
    gradient.addColorStop(0.7, 'rgba(255,255,255,0.04)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 512)

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace

    return texture
}

function Glow({
    position,
    scale,
    color,
    opacity,
}: {
    position: [number, number, number]
    scale: [number, number, number]
    color: string
    opacity: number
}) {
    const texture = useMemo(() => createGlowTexture(), [])

    return (
        <mesh
            position={position}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={scale}
        >
            <planeGeometry args={[1, 1]} />

            <meshBasicMaterial
                map={texture}
                color={color}
                transparent
                opacity={opacity}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
                side={THREE.DoubleSide}
            />
        </mesh>
    )
}

export default function CarUnderglow() {
    const redLight = useRef<THREE.PointLight>(null)
    const blueLight = useRef<THREE.PointLight>(null)
    const centerLight = useRef<THREE.PointLight>(null)

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime()

        const breathing = Math.sin(t * 0.7) * 0.08

        if (redLight.current) {
            redLight.current.intensity = 2.2 + breathing
        }

        if (blueLight.current) {
            blueLight.current.intensity = 2.2 + breathing
        }

        if (centerLight.current) {
            centerLight.current.intensity = 1.5 + breathing
        }
    })

    return (
        <group>
            {/* Main central illumination */}
            <Glow
                position={[0, -0.025, 0]}
                scale={[2.8, 4.8, 1]}
                color="#8ABFFF"
                opacity={0.55}
            />

            {/* Red left-side illumination */}
            <Glow
                position={[-0.85, -0.02, 0]}
                scale={[2.1, 4.2, 1]}
                color="#FF244D"
                opacity={0.65}
            />

            {/* Electric blue right-side illumination */}
            <Glow
                position={[0.85, -0.015, 0]}
                scale={[2.1, 4.2, 1]}
                color="#287BFF"
                opacity={0.7}
            />

            {/* Front accent */}
            <Glow
                position={[0, -0.01, -1.65]}
                scale={[2.2, 1.5, 1]}
                color="#C5DCFF"
                opacity={0.3}
            />

            {/* Rear accent */}
            <Glow
                position={[0, -0.01, 1.65]}
                scale={[2.2, 1.5, 1]}
                color="#FF244D"
                opacity={0.25}
            />

            {/* Physical light contribution */}
            <pointLight
                ref={redLight}
                position={[-0.9, 0.12, 0]}
                color="#FF244D"
                intensity={2.2}
                distance={3}
                decay={2}
            />

            <pointLight
                ref={blueLight}
                position={[0.9, 0.12, 0]}
                color="#287BFF"
                intensity={2.2}
                distance={3}
                decay={2}
            />

            <pointLight
                ref={centerLight}
                position={[0, 0.15, 0]}
                color="#8ABFFF"
                intensity={1.5}
                distance={3}
                decay={2}
            />
        </group>
    )
}