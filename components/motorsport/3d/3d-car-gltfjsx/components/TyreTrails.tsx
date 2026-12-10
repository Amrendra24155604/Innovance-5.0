'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const TRAIL_LENGTH = 8

function createTreadTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 1024

    const ctx = canvas.getContext('2d')!

    ctx.clearRect(0, 0, 256, 1024)

    function block(
        x: number,
        y: number,
        width: number,
        height: number,
        angle: number
    ) {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(angle)

        ctx.beginPath()
        ctx.moveTo(-width / 2, -height / 2)
        ctx.lineTo(width * 0.3, -height / 2)
        ctx.lineTo(width / 2, -height * 0.2)
        ctx.lineTo(width / 2, height * 0.3)
        ctx.lineTo(-width * 0.3, height / 2)
        ctx.lineTo(-width / 2, height * 0.2)
        ctx.closePath()

        ctx.fillStyle = '#ffffff'
        ctx.fill()

        ctx.restore()
    }

    for (let y = 0; y < 1100; y += 76) {
        block(48, y, 48, 55, -0.55)
        block(208, y + 38, 48, 55, 0.55)

        // Chevron tread
        ctx.beginPath()
        ctx.moveTo(128, y + 5)
        ctx.lineTo(94, y + 34)
        ctx.lineTo(107, y + 47)
        ctx.lineTo(128, y + 29)
        ctx.lineTo(149, y + 47)
        ctx.lineTo(162, y + 34)
        ctx.closePath()

        ctx.fillStyle = '#ffffff'
        ctx.fill()

        block(12, y + 30, 18, 44, 0)
        block(244, y + 30, 18, 44, 0)
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.ClampToEdgeWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.colorSpace = THREE.NoColorSpace
    texture.repeat.set(1, 1)
    texture.anisotropy = 8

    return texture
}

export function TyreTrails() {
    const leftMaterial = useRef<THREE.MeshBasicMaterial>(null!)
    const rightMaterial = useRef<THREE.MeshBasicMaterial>(null!)

    const texture = useMemo(() => createTreadTexture(), [])

    useFrame((_, delta) => {
        // Continuously scroll the tread backwards
        const speed = 0.8

        if (leftMaterial.current) {
            leftMaterial.current.map!.offset.y =
                (leftMaterial.current.map!.offset.y + delta * speed) % 1
        }

        if (rightMaterial.current) {
            rightMaterial.current.map!.offset.y =
                (rightMaterial.current.map!.offset.y + delta * speed) % 1
        }
    })

    return (
        <group position={[0, 0.025, 0]}>

            {/* LEFT REAR TYRE TRAIL */}
            <mesh
                position={[-0.88, 0, 2.5 + TRAIL_LENGTH / 2]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[0.38, TRAIL_LENGTH]} />

                <meshBasicMaterial
                    ref={leftMaterial}
                    map={texture}
                    color="#25282c"
                    transparent
                    opacity={0.95}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    toneMapped={false}
                />
            </mesh>

            {/* RIGHT REAR TYRE TRAIL */}
            <mesh
                position={[0.88, 0, 2.5 + TRAIL_LENGTH / 2]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[0.38, TRAIL_LENGTH]} />

                <meshBasicMaterial
                    ref={rightMaterial}
                    map={texture}
                    color="#25282c"
                    transparent
                    opacity={0.95}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    toneMapped={false}
                />
            </mesh>

        </group>
    )
}