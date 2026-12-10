'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const wheelParts = [
    {
        name: 'BL',
        tyre: 'WHEEL_BL_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
        rim: 'WHEEL_BL_LOD_A_WHEEL_REAR_mm_wheel_Vehicle_Exterior_mm_wheel_0',
        rotor: 'WHEEL_BL_LOD_A_ROTOR_REAR_mm_rotor_Vehicle_Exterior_mm_rotor_0',
    },
    {
        name: 'BR',
        tyre: 'WHEEL_BR_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
        rim: 'WHEEL_BR_LOD_A_WHEEL_REAR_mm_wheel_Vehicle_Exterior_mm_wheel_0',
        rotor: 'WHEEL_BR_LOD_A_ROTOR_REAR_mm_rotor_Vehicle_Exterior_mm_rotor_0',
    },
    {
        name: 'FL',
        tyre: 'WHEEL_FL_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
        rim: 'WHEEL_FL_LOD_A_WHEEL_mm_wheel_Vehicle_Exterior_mm_wheel_0',
        rotor: 'WHEEL_FL_LOD_A_ROTOR_mm_rotor_Vehicle_Exterior_mm_rotor_0',
    },
    {
        name: 'FR',
        tyre: 'WHEEL_FR_LOD_A_TYRE_mm_tyre_Vehicle_Exterior_mm_tyre_0',
        rim: 'WHEEL_FR_LOD_A_WHEEL_mm_wheel_Vehicle_Exterior_mm_wheel_0',
        rotor: 'WHEEL_FR_LOD_A_ROTOR_mm_rotor_Vehicle_Exterior_mm_rotor_0',
    },
]

export function CarWheels() {
    const { nodes } = useGLTF('/models/scene.glb')

    const wheelRefs = useRef<(THREE.Group | null)[]>([])

    const wheels = useMemo(() => {
        return wheelParts.map((wheel) => {
            const tyre = nodes[wheel.tyre] as THREE.Mesh
            const rim = nodes[wheel.rim] as THREE.Mesh
            const rotor = nodes[wheel.rotor] as THREE.Mesh

            if (!tyre || !rim || !rotor) {
                console.error(`Missing wheel geometry: ${wheel.name}`)
                return null
            }

            tyre.geometry.computeBoundingBox()

            const center = tyre.geometry.boundingBox!.getCenter(
                new THREE.Vector3()
            )

            const parts = [tyre, rim, rotor].map((original) => {
                const geometry = original.geometry.clone()

                geometry.translate(
                    -center.x,
                    -center.y,
                    -center.z
                )

                return {
                    geometry,
                    material: original.material,
                }
            })

            return {
                name: wheel.name,
                center: center.toArray() as [number, number, number],
                parts,
            }
        })
    }, [nodes])

    useFrame((_, delta) => {
        // Temporary fixed speed until VehicleMotion is connected.
        // This keeps the existing wheel animation working.
        const wheelSpeed = 8

        wheelRefs.current.forEach((wheel) => {
            if (!wheel) return

            wheel.rotation.x -= wheelSpeed * delta
        })
    })

    return (
        <group>
            {wheels.map((wheel, index) => {
                if (!wheel) return null

                return (
                    <group
                        key={wheel.name}
                        position={wheel.center}
                        ref={(el) => {
                            wheelRefs.current[index] = el
                        }}
                    >
                        {wheel.parts.map((part, i) => (
                            <mesh
                                key={i}
                                geometry={part.geometry}
                                material={part.material}
                                castShadow
                                receiveShadow
                            />
                        ))}
                    </group>
                )
            })}
        </group>
    )
}