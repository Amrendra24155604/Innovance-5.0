'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

const CRIMSON = '#A90F32'
const RED = '#E51B45'
const BLUE = '#173C78'
const ELECTRIC_BLUE = '#287BFF'
const WHITE = '#EAF0FA'
const SILVER = '#AEBBD0'

type MeshRecord = Record<string, THREE.Object3D>

function getUVBounds(mesh: THREE.Mesh, size: number) {
    const uv = mesh.geometry.getAttribute('uv')

    if (!uv) return null

    const bounds = {
        minX: Infinity,
        minY: Infinity,
        maxX: -Infinity,
        maxY: -Infinity,
    }

    for (let i = 0; i < uv.count; i++) {
        const x = uv.getX(i) * size
        const y = (1 - uv.getY(i)) * size

        bounds.minX = Math.min(bounds.minX, x)
        bounds.maxX = Math.max(bounds.maxX, x)
        bounds.minY = Math.min(bounds.minY, y)
        bounds.maxY = Math.max(bounds.maxY, y)
    }

    if (
        !Number.isFinite(bounds.minX) ||
        !Number.isFinite(bounds.minY)
    ) {
        return null
    }

    return {
        x: bounds.minX,
        y: bounds.minY,
        width: bounds.maxX - bounds.minX,
        height: bounds.maxY - bounds.minY,
    }
}

function clipToUVGeometry(
    ctx: CanvasRenderingContext2D,
    mesh: THREE.Mesh,
    size: number
) {
    const uv = mesh.geometry.getAttribute('uv')
    const index = mesh.geometry.index

    if (!uv) return false

    const count = index ? index.count : uv.count

    ctx.beginPath()

    for (let i = 0; i < count; i += 3) {
        const ids = [
            index ? index.getX(i) : i,
            index ? index.getX(i + 1) : i + 1,
            index ? index.getX(i + 2) : i + 2,
        ]

        const points = ids.map((id) => ({
            x: uv.getX(id) * size,
            y: (1 - uv.getY(id)) * size,
        }))

        ctx.moveTo(points[0].x, points[0].y)
        ctx.lineTo(points[1].x, points[1].y)
        ctx.lineTo(points[2].x, points[2].y)
        ctx.closePath()
    }

    ctx.clip()

    return true
}

function seededRandom(seed: number) {
    let value = seed

    return () => {
        value = (value * 16807) % 2147483647
        return (value - 1) / 2147483646
    }
}

function drawGraffitiStrokes(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    seed: number
) {
    const random = seededRandom(seed)

    ctx.save()

    // Large angular crimson strokes
    ctx.globalAlpha = 0.82
    ctx.fillStyle = CRIMSON

    ctx.beginPath()
    ctx.moveTo(x, y + height * 0.2)
    ctx.lineTo(x + width * 0.38, y)
    ctx.lineTo(x + width * 0.52, y + height * 0.12)
    ctx.lineTo(x + width * 0.18, y + height * 0.42)
    ctx.closePath()
    ctx.fill()

    // Midnight-blue graphic
    ctx.globalAlpha = 0.88
    ctx.fillStyle = BLUE

    ctx.beginPath()
    ctx.moveTo(x + width * 0.45, y + height * 0.72)
    ctx.lineTo(x + width, y + height * 0.32)
    ctx.lineTo(x + width * 0.92, y + height * 0.7)
    ctx.lineTo(x + width * 0.58, y + height)
    ctx.closePath()
    ctx.fill()

    // Thin racing strokes
    for (let i = 0; i < 5; i++) {
        const startX = x + width * random()
        const startY = y + height * random()

        ctx.strokeStyle = i % 2 === 0 ? RED : ELECTRIC_BLUE
        ctx.lineWidth = Math.max(2, height * 0.018)

        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.lineTo(
            startX + width * 0.16,
            startY - height * 0.12
        )
        ctx.stroke()
    }

    // Paint splashes
    for (let i = 0; i < 35; i++) {
        const px = x + width * random()
        const py = y + height * random()
        const radius = 1.5 + random() * Math.max(2, height * 0.018)

        ctx.globalAlpha = 0.35 + random() * 0.45

        ctx.fillStyle =
            i % 3 === 0 ? WHITE :
                i % 3 === 1 ? RED :
                    ELECTRIC_BLUE

        ctx.beginPath()
        ctx.arc(px, py, radius, 0, Math.PI * 2)
        ctx.fill()
    }

    ctx.restore()
}

function drawDoorBranding(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number
) {
    if (width < 20 || height < 20) return

    ctx.save()

    const centerX = x + width / 2
    const centerY = y + height / 2

    ctx.translate(centerX, centerY)

    // Racing typography
    ctx.transform(1, 0, -0.13, 1, 0, 0)

    const fontSize = Math.min(height * 0.19, width * 0.105, 42)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Small upper label
    ctx.font = `800 ${Math.max(9, fontSize * 0.32)}px Arial`

    ctx.fillStyle = SILVER

    ctx.fillText(
        'IoT LABS',
        0,
        -fontSize * 0.85
    )

    // Main wordmark
    ctx.font = `italic 900 ${fontSize}px Arial`

    ctx.lineWidth = Math.max(2, fontSize * 0.07)
    ctx.strokeStyle = '#101522'

    ctx.strokeText('INNOVANCE', 0, 0)

    ctx.fillStyle = WHITE
    ctx.fillText('INNOVANCE', 0, 0)

    // Event edition
    ctx.font = `900 ${fontSize * 0.48}px Arial`
    ctx.fillStyle = ELECTRIC_BLUE

    ctx.fillText(
        '5.0',
        0,
        fontSize * 0.85
    )

    // Red underline
    ctx.strokeStyle = RED
    ctx.lineWidth = Math.max(2, fontSize * 0.09)

    ctx.beginPath()
    ctx.moveTo(-width * 0.29, fontSize * 1.15)
    ctx.lineTo(width * 0.29, fontSize * 1.15)
    ctx.stroke()

    ctx.restore()
}

function createLiveryTexture(
    originalTexture: THREE.Texture,
    nodes: MeshRecord
) {
    const image = originalTexture.image

    const width = image.width || image.naturalWidth
    const height = image.height || image.naturalHeight

    const canvas = document.createElement('canvas')

    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')

    if (!ctx) {
        throw new Error('Could not create graffiti texture canvas')
    }

    // Preserve original BMW texture.
    ctx.drawImage(image, 0, 0, width, height)

    const exteriorMeshes = Object.entries(nodes)
        .filter(([name, node]) => {
            return (
                name.includes('_mm_ext_') &&
                (
                    name.includes('BODY') ||
                    name.includes('DOOR') ||
                    name.includes('BOOT') ||
                    name.includes('FRONTBUMPER') ||
                    name.includes('REARBUMPER')
                ) &&
                (node as THREE.Mesh).isMesh
            )
        })

    exteriorMeshes.forEach(([name, node], index) => {
        const mesh = node as THREE.Mesh

        const bounds = getUVBounds(mesh, width)

        if (!bounds) return

        const { x, y, width: w, height: h } = bounds

        if (w < 4 || h < 4) return

        ctx.save()

        if (!clipToUVGeometry(ctx, mesh, width)) {
            ctx.restore()
            return
        }

        // Door-specific typography
        if (name.includes('DOOR_LEFT') || name.includes('DOOR_RIGHT')) {
            drawGraffitiStrokes(ctx, x, y, w, h, index + 10)

            drawDoorBranding(
                ctx,
                x + w * 0.08,
                y + h * 0.08,
                w * 0.84,
                h * 0.84
            )
        } else {
            drawGraffitiStrokes(ctx, x, y, w, h, index + 100)
        }

        ctx.restore()
    })

    const texture = originalTexture.clone()

    texture.image = canvas
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true

    return texture
}

export function useGraffitiLivery(
    originalMaterial: THREE.MeshPhysicalMaterial,
    nodes: MeshRecord
) {
    return useMemo(() => {
        const material = originalMaterial.clone()

        material.color.multiplyScalar(0.78)

        if (originalMaterial.map) {
            material.map = createLiveryTexture(
                originalMaterial.map,
                nodes
            )
        }

        return material
    }, [originalMaterial, nodes])
}