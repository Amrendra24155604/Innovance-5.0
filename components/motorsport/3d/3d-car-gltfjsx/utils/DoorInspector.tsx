'use client'

import { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export default function DoorInspector() {
    const { nodes } = useGLTF('/models/scene.glb')

    useEffect(() => {
        const doorNames = [
            'LOD_A_DOOR_LEFT_mm_ext_Vehicle_Exterior_mm_ext_0',
            'LOD_A_DOOR_RIGHT_mm_ext_Vehicle_Exterior_mm_ext_0',
        ]

        doorNames.forEach((name) => {
            const door = nodes[name] as THREE.Mesh

            door.geometry.computeBoundingBox()

            const box = door.geometry.boundingBox!

            console.log(`DOOR: ${name}`)

            console.log('Position:', door.position.toArray())
            console.log('Rotation:', door.rotation.toArray())
            console.log('Scale:', door.scale.toArray())

            console.log('Bounding Box:', {
                min: box.min.toArray(),
                max: box.max.toArray(),
                center: box.getCenter(new THREE.Vector3()).toArray(),
                size: box.getSize(new THREE.Vector3()).toArray(),
            })
        })
    }, [nodes])

    return null
}