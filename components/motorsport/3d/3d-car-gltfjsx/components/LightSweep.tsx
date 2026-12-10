'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function LightSweep() {
    const lightRef = useRef<THREE.SpotLight>(null)
    const targetRef = useRef<THREE.Object3D>(null)

    useFrame(({ clock }) => {
        const time = clock.getElapsedTime()

        // Smoothly sweep the light from left to right
        const sweep = Math.sin(time * 0.3)

        if (lightRef.current) {
            lightRef.current.position.x = sweep * 5
            lightRef.current.position.z = -3
        }

        if (targetRef.current) {
            targetRef.current.position.x = sweep * 0.8
            targetRef.current.position.y = 0.5
            targetRef.current.position.z = 0
        }
    })

    return (
        <>
            <spotLight
                ref={lightRef}
                color="#D9E9FF"
                intensity={45}
                distance={12}
                angle={0.32}
                penumbra={0.95}
                decay={2}
                castShadow={false}
            />

            <object3D ref={targetRef} position={[0, 0.5, 0]} />
        </>
    )
}