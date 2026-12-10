'use client'

import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useVehicleMotion } from './VehicleMotion'

export default function CinematicCamera() {
    const { camera } = useThree()
    const motion = useVehicleMotion()
    const lookAt = useRef(new THREE.Vector3())

    useFrame((_, delta) => {
        const s = motion.current
        const dt = Math.min(delta, 0.05)

        // Follow from behind and above; yaw makes the camera follow the car's heading.
        const offset = new THREE.Vector3(
            s.x + Math.sin(s.yaw) * 5,
            2.7,
            s.z + Math.cos(s.yaw) * 8
        )
        const desired = offset
        camera.position.lerp(desired, 1 - Math.exp(-3.2 * dt))

        lookAt.current.set(
            s.x + Math.sin(s.yaw) * 2,
            0.65,
            s.z - Math.cos(s.yaw) * 3
        )
        camera.lookAt(lookAt.current)
    })

    return null
}
