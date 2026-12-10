'use client'

import { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'

const wheelNames = [
    'WHEEL_BL_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
    'WHEEL_BR_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
    'WHEEL_FL_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
    'WHEEL_FR_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
]

export default function WheelInspector() {
    const { scene } = useGLTF('/models/scene.glb')

    useEffect(() => {
        scene.updateMatrixWorld(true)

        wheelNames.forEach((name) => {
            const wheel = scene.getObjectByName(name)

            if (!wheel) {
                console.warn('Wheel not found:', name)
                return
            }

            const box = new Box3().setFromObject(wheel)
            const center = box.getCenter(new Vector3())

            console.log(name, {
                center: center.toArray(),
                position: wheel.position.toArray(),
                rotation: wheel.rotation.toArray(),
                scale: wheel.scale.toArray(),
            })
        })
    }, [scene])

    return null
}