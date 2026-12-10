'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

export default function LightAnimation() {
    const blueRef = useRef<THREE.PointLight>(null)
    const redRef = useRef<THREE.PointLight>(null)
    const whiteRef = useRef<THREE.PointLight>(null)

    useFrame(({ clock }) => {
        const time = clock.getElapsedTime()

        if (blueRef.current) {
            blueRef.current.intensity =
                2.5 + Math.sin(time * 0.7) * 0.35
        }

        if (redRef.current) {
            redRef.current.intensity =
                1.8 + Math.sin(time * 0.6 + 1.5) * 0.25
        }

        if (whiteRef.current) {
            whiteRef.current.intensity =
                3 + Math.sin(time * 0.4 + 2) * 0.2
        }
    })

    return (
        <>
            <pointLight
                ref={blueRef}
                position={[4, 2, 2]}
                color="#287BFF"
                intensity={2.5}
                distance={7}
                decay={2}
            />

            <pointLight
                ref={redRef}
                position={[-4, 2, 1]}
                color="#FF244D"
                intensity={1.8}
                distance={7}
                decay={2}
            />

            <pointLight
                ref={whiteRef}
                position={[0, 5, 0]}
                color="#FFFFFF"
                intensity={3}
                distance={8}
                decay={2}
            />
        </>
    )
}