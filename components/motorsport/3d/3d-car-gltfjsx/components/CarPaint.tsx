'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

interface CarPaintProps {
    material: THREE.Material
    darkness?: number
}

export default function CarPaint({
    material,
    darkness = 0.72,
}: CarPaintProps) {
    const darkMaterial = useMemo(() => {
        const cloned = material.clone()

        const paint = cloned as THREE.MeshStandardMaterial

        if (paint.color) {
            paint.color.multiplyScalar(darkness)
        }

        return cloned
    }, [material, darkness])

    return <primitive object={darkMaterial} attach="material" />
}