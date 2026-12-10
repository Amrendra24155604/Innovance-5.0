'use client'

import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from 'three-stdlib'
import * as THREE from 'three'

interface CameraAnimationProps {
    autoRotate?: boolean
    rotationSpeed?: number
    followTarget?: [number, number, number]
}

export default function CameraAnimation({
    autoRotate = true,
    rotationSpeed = 0.035,
    followTarget = [0, 0.5, 0],
}: CameraAnimationProps) {
    const { camera, controls } = useThree()

    const angle = useRef(0)
    const controlsRef = useRef<OrbitControls | null>(null)
    const desiredTarget = useRef(new THREE.Vector3(...followTarget))

    useEffect(() => {
        controlsRef.current = controls as OrbitControls
    }, [controls])

    useFrame((_, delta) => {
        const orbit = controlsRef.current

        if (!orbit) return

        // Keep the camera focused on the BMW
        orbit.target.lerp(
            desiredTarget.current,
            1 - Math.exp(-3 * delta)
        )

        // Slowly rotate the camera when enabled
        if (autoRotate) {
            angle.current += rotationSpeed * delta

            const offset = camera.position.clone()
                .sub(orbit.target)

            const radius = Math.sqrt(
                offset.x * offset.x +
                offset.z * offset.z
            )

            const currentAngle = Math.atan2(
                offset.x,
                offset.z
            )

            const nextAngle =
                currentAngle + rotationSpeed * delta

            const desiredPosition = new THREE.Vector3(
                Math.sin(nextAngle) * radius,
                camera.position.y,
                Math.cos(nextAngle) * radius
            ).add(orbit.target)

            camera.position.lerp(
                desiredPosition,
                1 - Math.exp(-1.5 * delta)
            )
        }

        orbit.update()
    })

    return null
}