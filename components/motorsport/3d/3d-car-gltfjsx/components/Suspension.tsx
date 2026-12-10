'use client'

import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useVehicleMotion } from './VehicleMotion'

/**
 * Wrap the car body (not the wheel assemblies) with this component.
 * It adds subtle pitch, roll and vertical chassis movement.
 */
export default function Suspension({ children }: { children: ReactNode }) {
    const body = useRef<THREE.Group>(null!)
    const motion = useVehicleMotion()

    useFrame((_, delta) => {
        if (!body.current) return
        const s = motion.current
        const dt = Math.min(delta, 0.05)

        const pitch = THREE.MathUtils.clamp(-s.acceleration * 0.006, -0.055, 0.055)
        const roll = THREE.MathUtils.clamp(-s.lateralAcceleration * 0.004, -0.045, 0.045)
        const bounce = Math.sin(performance.now() * 0.006) * Math.min(Math.abs(s.speed) / 12, 1) * 0.008

        body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, pitch, 7, dt)
        body.current.rotation.z = THREE.MathUtils.damp(body.current.rotation.z, roll, 7, dt)
        body.current.position.y = THREE.MathUtils.damp(body.current.position.y, bounce, 8, dt)
    })

    return <group ref={body}>{children}</group>
}
