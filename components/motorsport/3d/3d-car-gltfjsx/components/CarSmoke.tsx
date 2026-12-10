'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const PARTICLE_COUNT = 55

type SmokeParticle = {
    phase: number
    speed: number
    size: number
    driftX: number
    driftZ: number
    turbulence: number
    rotation: number
}

function createSmokeTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256

    const ctx = canvas.getContext('2d')!

    // Main soft smoke body
    const gradient = ctx.createRadialGradient(
        128, 128, 5,
        128, 128, 125
    )

    gradient.addColorStop(0, 'rgba(255,255,255,0.75)')
    gradient.addColorStop(0.2, 'rgba(240,245,255,0.55)')
    gradient.addColorStop(0.45, 'rgba(215,230,245,0.25)')
    gradient.addColorStop(0.7, 'rgba(190,210,230,0.09)')
    gradient.addColorStop(1, 'rgba(180,200,225,0)')

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)

    // Add irregular soft cloud formations
    for (let i = 0; i < 90; i++) {
        const x = 45 + Math.random() * 166
        const y = 45 + Math.random() * 166
        const radius = 8 + Math.random() * 35

        const cloud = ctx.createRadialGradient(
            x, y, 1,
            x, y, radius
        )

        cloud.addColorStop(
            0,
            'rgba(255,255,255,0.13)'
        )

        cloud.addColorStop(
            1,
            'rgba(255,255,255,0)'
        )

        ctx.fillStyle = cloud
        ctx.fillRect(
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        )
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace

    return texture
}

function SmokeEmitter({
    position,
    direction = 1,
}: {
    position: [number, number, number]
    direction?: number
}) {
    const groupRef = useRef<THREE.Group>(null)

    const texture = useMemo(
        () => createSmokeTexture(),
        []
    )

    const particles = useMemo<SmokeParticle[]>(() => {
        return Array.from(
            { length: PARTICLE_COUNT },
            (_, i) => ({
                phase: i / PARTICLE_COUNT,
                speed: 0.12 + Math.random() * 0.12,
                size: 0.35 + Math.random() * 0.55,
                driftX: (Math.random() - 0.5) * 1.5,
                driftZ: Math.random() * 1.3,
                turbulence: 0.3 + Math.random() * 0.7,
                rotation: Math.random() * Math.PI,
            })
        )
    }, [])

    useFrame(({ clock }, delta) => {
        const group = groupRef.current

        if (!group) return

        const time = clock.getElapsedTime()

        group.children.forEach((child, index) => {
            const particle = particles[index]

            const sprite = child as THREE.Sprite
            const material = sprite.material as THREE.SpriteMaterial

            // Continuous particle lifecycle
            const life = (
                particle.phase +
                time * particle.speed
            ) % 1

            // Smooth expansion
            const expansion = 0.55 + life * 1.9

            // Organic sideways turbulence
            const turbulenceX =
                Math.sin(time * 1.8 + index * 2.1) *
                particle.turbulence *
                life

            const turbulenceZ =
                Math.cos(time * 1.3 + index * 1.7) *
                0.2

            sprite.position.set(
                particle.driftX * life + turbulenceX,
                life * 1.5,
                direction * (
                    particle.driftZ * life +
                    turbulenceZ
                )
            )

            // Different horizontal and vertical expansion
            sprite.scale.set(
                particle.size * expansion * 1.5,
                particle.size * expansion,
                1
            )

            sprite.material.rotation =
                particle.rotation +
                Math.sin(time * 0.4 + index) * 0.12

            // Fade in and out smoothly
            const fadeIn = THREE.MathUtils.smoothstep(
                life,
                0,
                0.18
            )

            const fadeOut = 1 - THREE.MathUtils.smoothstep(
                life,
                0.55,
                1
            )

            material.opacity =
                0.02 * fadeIn * fadeOut

            // Ensure material changes are reflected
            material.needsUpdate = false
        })
    })

    return (
        <group ref={groupRef} position={position}>
            {particles.map((particle, index) => (
                <sprite
                    key={index}
                    position={[0, 0, 0]}
                    scale={[
                        particle.size,
                        particle.size,
                        1,
                    ]}
                >
                    <spriteMaterial
                        map={texture}
                        color="#B9CBE0"
                        transparent
                        opacity={0.15}
                        depthWrite={false}
                        blending={THREE.NormalBlending}
                        toneMapped={false}
                    />
                </sprite>
            ))}
        </group>
    )
}

export default function CarSmoke() {
    return (
        <group>
            {/* Left rear tyre */}
            <SmokeEmitter
                position={[-0.9, 0.15, 1.65]}
                direction={1}
            />

            {/* Right rear tyre */}
            <SmokeEmitter
                position={[0.9, 0.15, 1.65]}
                direction={1}
            />

            {/* Central background smoke */}
            <SmokeEmitter
                position={[0, 0.2, 1.9]}
                direction={1}
            />
        </group>
    )
}