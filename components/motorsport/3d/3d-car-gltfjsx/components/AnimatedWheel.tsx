'use client'

import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useVehicleMotion } from './VehicleMotion'

/**
 * Use this wrapper around an individual wheel assembly.
 * The wheel's rotation axis is X for the coordinate system used by this BMW.
 * The assembly must be positioned at its wheel centre and its geometry must be
 * local to the pivot. Do not wrap geometry whose vertices are still in world space.
 */
export default function AnimatedWheel({
    children,
    radius = 0.35,
    direction = 1,
}: {
    children: ReactNode
    radius?: number
    direction?: 1 | -1
}) {
    const pivot = useRef<THREE.Group>(null!)
    const motion = useVehicleMotion()

    useFrame((_, delta) => {
        if (!pivot.current) return
        const speed = motion.current.speed
        pivot.current.rotation.x += (speed / Math.max(radius, 0.05)) * delta * direction
    })

    return <group ref={pivot}>{children}</group>
}
