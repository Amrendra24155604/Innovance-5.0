'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function CarLights() {
    const headlights = useRef<THREE.Group>(null)
    const taillights = useRef<THREE.Group>(null)

    useFrame(({ clock }) => {
        const pulse = 0.96 + Math.sin(clock.elapsedTime * 2) * 0.04

        if (headlights.current) {
            headlights.current.children.forEach((child) => {
                if (child instanceof THREE.PointLight) {
                    child.intensity = 18 * pulse
                }
            })
        }

        if (taillights.current) {
            taillights.current.children.forEach((child) => {
                if (child instanceof THREE.PointLight) {
                    child.intensity = 4 * pulse
                }
            })
        }
    })

    return (
        <group>

            {/* FRONT HEADLIGHTS */}
            <group ref={headlights}>

                <pointLight
                    position={[-0.83, 0.39, -2.15]}
                    color="#d9efff"
                    intensity={1800}
                    distance={9}
                    decay={2}
                />

                <pointLight
                    position={[0.845, 0.39, -2.15]}
                    color="#d9efff"
                    intensity={1800}
                    distance={9}
                    decay={2}
                />

                {/* Headlight lens glow */}
                <mesh position={[-0.83, 0.39, -2.15]}>
                    <sphereGeometry args={[0.09, 16, 16]} />
                    <meshBasicMaterial color="#ffffff" />
                </mesh>

                <mesh position={[0.845, 0.39, -2.15]}>
                    <sphereGeometry args={[0.09, 16, 16]} />
                    <meshBasicMaterial color="#ffffff" />
                </mesh>

                {/* Forward light beams */}
                <spotLight
                    position={[-0.83, 0.39, -2.15]}
                    target-position={[-0.83, 0.1, -8]}
                    color="#d9efff"
                    intensity={3500}
                    angle={0.35}
                    penumbra={0.7}
                    distance={18}
                />

                <spotLight
                    position={[0.845, 0.39, -2.15]}
                    target-position={[0.845, 0.1, -8]}
                    color="#d9efff"
                    intensity={35}
                    angle={1}
                    penumbra={0.7}
                    distance={18}
                />

            </group>

            {/* REAR TAILLIGHTS */}
            <group ref={taillights}>

                <pointLight
                    position={[-0.75, 0.74, 2.36]}
                    color="#ff001e"
                    intensity={4}
                    distance={4}
                />

                <pointLight
                    position={[0.75, 0.74, 2.36]}
                    color="#ff001e"
                    intensity={4}
                    distance={4}
                />

                <mesh position={[-0.75, 0.74, 2.43]}>
                    <boxGeometry args={[0.38, 0.045, 0.025]} />
                    <meshBasicMaterial
                        color="#ff001e"
                        toneMapped={false}
                    />
                </mesh>

                <mesh position={[0.75, 0.74, 2.43]}>
                    <boxGeometry args={[0.38, 0.045, 0.025]} />
                    <meshBasicMaterial
                        color="#ff001e"
                        toneMapped={false}
                    />
                </mesh>

            </group>

        </group>
    )
}