'use client'

import { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export default function UVAtlasExporter() {
    const { nodes, materials } = useGLTF('/models/scene.glb')

    useEffect(() => {
        const canvas = document.createElement('canvas')
        canvas.width = 2048
        canvas.height = 2048

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Dark background
        ctx.fillStyle = '#10131B'
        ctx.fillRect(0, 0, 2048, 2048)

        const colors: Record<string, string> = {
            BODY: '#FF315B',
            DOOR: '#258BFF',
            FRONT: '#FFD166',
            REAR: '#A78BFA',
            OTHER: '#D7E1F0',
        }

        Object.entries(nodes).forEach(([name, node]) => {
            if (!(node instanceof THREE.Mesh)) return

            const material = node.material
            const materialArray = Array.isArray(material)
                ? material
                : [material]

            const isExterior = materialArray.some(
                (mat) => mat === materials.Vehicle_Exterior_mm_ext
            )

            if (!isExterior) return

            const geometry = node.geometry
            const uv = geometry.getAttribute('uv')

            if (!uv) return

            let color = colors.OTHER

            if (name.includes('DOOR')) color = colors.DOOR
            else if (name.includes('FRONT')) color = colors.FRONT
            else if (name.includes('REAR') || name.includes('BOOT')) {
                color = colors.REAR
            } else if (name.includes('BODY')) {
                color = colors.BODY
            }

            const index = geometry.index
            const count = index ? index.count : uv.count

            ctx.beginPath()
            ctx.strokeStyle = color
            ctx.lineWidth = 2

            for (let i = 0; i < count; i += 3) {
                const ids = [
                    index ? index.getX(i) : i,
                    index ? index.getX(i + 1) : i + 1,
                    index ? index.getX(i + 2) : i + 2,
                ]

                const points = ids.map((id) => ({
                    x: uv.getX(id) * canvas.width,
                    y: (1 - uv.getY(id)) * canvas.height,
                }))

                ctx.moveTo(points[0].x, points[0].y)
                ctx.lineTo(points[1].x, points[1].y)
                ctx.lineTo(points[2].x, points[2].y)
                ctx.closePath()
            }

            ctx.stroke()
        })

        const link = document.createElement('a')
        link.download = 'innovance-bmw-uv-layout.png'
        link.href = canvas.toDataURL('image/png')
        link.click()

        console.log('BMW UV layout exported successfully')
    }, [nodes, materials])

    return null
}