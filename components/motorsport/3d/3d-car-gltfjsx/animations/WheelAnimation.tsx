'use client'

import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'

interface WheelAnimationProps {
    speed?: number
}

export default function WheelAnimation({
    speed = 0.12,
}: WheelAnimationProps) {
    useFrame((_, delta) => {
        const wheelGroups = window.__BMW_WHEEL_REFS__

        if (!wheelGroups) return

        wheelGroups.forEach((wheel) => {
            if (wheel) {
                wheel.rotation.x += speed * delta
            }
        })
    })

    return null
}