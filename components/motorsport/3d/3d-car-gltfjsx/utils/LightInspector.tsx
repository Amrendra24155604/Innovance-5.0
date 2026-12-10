'use client'

import { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const lightNames = [
    'LOD_A_HEADLIGHT_LENS_LEFT_mm_windows_Vehicle_Exterior_mm_windows_0',
    'LOD_A_HEADLIGHT_LENS_RIGHT_mm_windows_Vehicle_Exterior_mm_windows_0',
    'LOD_A_FRONTBUMPER_mm_lights_Vehicle_Exterior_mm_lights_0',
    'LOD_A_REARBUMPER_mm_lights_Vehicle_Exterior_mm_lights_0',
    'LOD_A_BODY_mm_lights_Vehicle_Exterior_mm_lights_0',
]

export default function LightInspector() {
    const { nodes } = useGLTF('/models/scene.glb')

    useEffect(() => {
        lightNames.forEach((name) => {
            const mesh = nodes[name] as THREE.Mesh

            if (!mesh) {
                console.warn('Missing:', name)
                return
            }

            mesh.geometry.computeBoundingBox()

            const box = mesh.geometry.boundingBox!
            const center = box.getCenter(new THREE.Vector3())

            console.log(name, {
                center: center.toArray().map(n => Number(n.toFixed(4))),
                min: box.min.toArray().map(n => Number(n.toFixed(4))),
                max: box.max.toArray().map(n => Number(n.toFixed(4))),
            })
        })
    }, [nodes])

    return null
}