'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const PARTICLE_COUNT = 180

export default function FloatingParticles() {
    const pointsRef = useRef<THREE.Points>(null)

    const { positions, colors, sizes, phases, speeds } = useMemo(() => {
        const positions = new Float32Array(PARTICLE_COUNT * 3)
        const colors = new Float32Array(PARTICLE_COUNT * 3)
        const sizes = new Float32Array(PARTICLE_COUNT)
        const phases = new Float32Array(PARTICLE_COUNT)
        const speeds = new Float32Array(PARTICLE_COUNT)

        const palette = [
            new THREE.Color('#FF244D'),
            new THREE.Color('#287BFF'),
            new THREE.Color('#FFFFFF'),
            new THREE.Color('#8ABFFF'),
        ]

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 10
            positions[i * 3 + 1] = Math.random() * 5
            positions[i * 3 + 2] = (Math.random() - 0.5) * 10

            const color = palette[
                Math.floor(Math.random() * palette.length)
            ]

            colors[i * 3] = color.r
            colors[i * 3 + 1] = color.g
            colors[i * 3 + 2] = color.b

            sizes[i] = 0.025 + Math.random() * 0.045
            phases[i] = Math.random() * Math.PI * 2
            speeds[i] = 0.12 + Math.random() * 0.3
        }

        return {
            positions,
            colors,
            sizes,
            phases,
            speeds,
        }
    }, [])

    useFrame(({ clock }, delta) => {
        const points = pointsRef.current

        if (!points) return

        const time = clock.getElapsedTime()
        const positionAttribute = points.geometry.attributes.position
        const array = positionAttribute.array as Float32Array

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const index = i * 3

            array[index + 1] += speeds[i] * delta

            array[index] +=
                Math.sin(time * 0.5 + phases[i]) * delta * 0.08

            array[index + 2] +=
                Math.cos(time * 0.4 + phases[i]) * delta * 0.05

            if (array[index + 1] > 5) {
                array[index + 1] = 0
            }
        }

        positionAttribute.needsUpdate = true

        // Gentle overall particle-field movement
        points.rotation.y = Math.sin(time * 0.12) * 0.08
    })

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[positions, 3]}
                />

                <bufferAttribute
                    attach="attributes-color"
                    args={[colors, 3]}
                />
            </bufferGeometry>

            <pointsMaterial
                vertexColors
                size={0.055}
                transparent
                opacity={0.75}
                depthWrite={false}
                sizeAttenuation
                blending={THREE.AdditiveBlending}
                toneMapped={false}
            />
        </points>
    )
}