'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function StudioLighting() {
    const blueLight = useRef<THREE.SpotLight>(null)
    const redLight = useRef<THREE.SpotLight>(null)
    const whiteLight = useRef<THREE.SpotLight>(null)
    const violetLight = useRef<THREE.PointLight>(null)

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime()

        // Subtle theatrical breathing
        if (blueLight.current) {
            blueLight.current.intensity = 65 + Math.sin(t * 0.5) * 3
        }

        if (redLight.current) {
            redLight.current.intensity = 32 + Math.sin(t * 0.6 + 1) * 2
        }

        if (whiteLight.current) {
            whiteLight.current.intensity = 85 + Math.sin(t * 0.4) * 3
        }

        if (violetLight.current) {
            violetLight.current.intensity = 12 + Math.sin(t * 0.7) * 2
        }
    })

    return (
        <>
            {/* Minimal ambient illumination */}
            <ambientLight intensity={0.2} />

            {/* BLUE THEATRICAL KEY LIGHT */}
            <spotLight
                ref={blueLight}
                position={[4, 5, -3]}
                target-position={[0, 0.5, 0]}
                angle={0.8}
                penumbra={0.9}
                intensity={65}
                color="#287BFF"
                distance={20}
                decay={2}
            />

            {/* RED RIM LIGHT */}
            <spotLight
                ref={redLight}
                position={[-5, 2.5, 1]}
                target-position={[0, 0.5, 0]}
                angle={0.75}
                penumbra={1}
                intensity={32}
                color="#FF244D"
                distance={18}
                decay={2}
            />

            {/* NEUTRAL WHITE TOP LIGHT */}
            <spotLight
                ref={whiteLight}
                position={[0, 8, 2]}
                target-position={[0, 0, 0]}
                angle={0.65}
                penumbra={1}
                intensity={85}
                color="#FFFFFF"
                distance={20}
                decay={2}
            />

            {/* VIOLET ATMOSPHERIC FILL */}
            <pointLight
                ref={violetLight}
                position={[0, 1, 5]}
                intensity={12}
                color="#873BFF"
                distance={12}
                decay={2}
            />

            {/* COOL FRONT FILL */}
            <pointLight
                position={[0, 2, -5]}
                intensity={18}
                color="#C5DCFF"
                distance={15}
                decay={2}
            />

            {/* SUBTLE SIDE HIGHLIGHT */}
            <pointLight
                position={[5, 1, 3]}
                intensity={15}
                color="#65BFFF"
                distance={10}
                decay={2}
            />
        </>
    )
}