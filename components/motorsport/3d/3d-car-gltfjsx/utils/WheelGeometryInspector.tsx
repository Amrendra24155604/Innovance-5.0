'use client'

import { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export default function WheelGeometryInspector() {
    const { nodes } = useGLTF('/models/scene.glb')

    useEffect(() => {
        const names = [
            'WHEEL_BL_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
            'WHEEL_BR_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
            'WHEEL_FL_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
            'WHEEL_FR_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
        ]

        names.forEach((name) => {
            const mesh = nodes[name] as THREE.Mesh
            const geometry = mesh.geometry
            geometry.computeBoundingBox()

            console.log(name, {
                boundingBox: geometry.boundingBox,
                vertexCount: geometry.attributes.position.count,
                geometryCenter: geometry.boundingBox?.getCenter(
                    new THREE.Vector3()
                ).toArray(),
            })
        })
    }, [nodes])

    return null
}