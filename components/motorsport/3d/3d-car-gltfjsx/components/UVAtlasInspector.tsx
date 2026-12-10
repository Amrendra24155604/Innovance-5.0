'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

type MeshEntry = {
    name: string
    mesh: THREE.Mesh
}

const ATLAS_URL = '/textures/bmw-exterior-atlas.png'
const MODEL_URL = '/models/scene.glb'

export default function UVAtlasInspector() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const [meshes, setMeshes] = useState<MeshEntry[]>([])
    const [selectedName, setSelectedName] = useState('')
    const [atlas, setAtlas] = useState<HTMLImageElement | null>(null)
    const [error, setError] = useState('')

    // Load original atlas.
    useEffect(() => {
        const image = new Image()

        image.onload = () => setAtlas(image)
        image.onerror = () => {
            setError(`Could not load texture: ${ATLAS_URL}`)
        }

        image.src = ATLAS_URL
    }, [])

    // Load GLB independently of the R3F Canvas.
    useEffect(() => {
        const loader = new GLTFLoader()

        loader.load(
            MODEL_URL,
            (gltf) => {
                const entries: MeshEntry[] = []

                gltf.scene.traverse((object) => {
                    if (!(object instanceof THREE.Mesh)) return

                    if (!object.geometry.getAttribute('uv')) return

                    entries.push({
                        name: object.name,
                        mesh: object,
                    })
                })

                entries.sort((a, b) =>
                    a.name.localeCompare(b.name)
                )

                setMeshes(entries)

                const firstBody = entries.find((entry) =>
                    entry.name.includes('DOOR_LEFT_mm_ext')
                )

                setSelectedName(
                    firstBody?.name || entries[0]?.name || ''
                )
            },
            undefined,
            () => setError('Could not load the BMW GLB model.')
        )
    }, [])

    const selectedMesh = useMemo(
        () => meshes.find((entry) => entry.name === selectedName)?.mesh,
        [meshes, selectedName]
    )

    // Draw atlas and selected mesh UV triangles.
    useEffect(() => {
        const canvas = canvasRef.current

        if (!canvas || !atlas || !selectedMesh) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const width = atlas.naturalWidth
        const height = atlas.naturalHeight

        canvas.width = width
        canvas.height = height

        ctx.clearRect(0, 0, width, height)
        ctx.drawImage(atlas, 0, 0, width, height)

        const uv = selectedMesh.geometry.getAttribute('uv')
        const index = selectedMesh.geometry.index

        if (!uv) return

        const triangleCount = index
            ? index.count / 3
            : uv.count / 3

        ctx.fillStyle = 'rgba(0, 255, 180, 0.45)'
        ctx.strokeStyle = '#00ffb4'
        ctx.lineWidth = Math.max(3, width / 250)
        ctx.shadowColor = '#00ffb4'
        ctx.shadowBlur = 5
        for (let i = 0; i < triangleCount; i++) {
            const ids = index
                ? [
                    index.getX(i * 3),
                    index.getX(i * 3 + 1),
                    index.getX(i * 3 + 2),
                ]
                : [i * 3, i * 3 + 1, i * 3 + 2]

            const points = ids.map((id) => ({
                x: uv.getX(id) * width,
                y: (1 - uv.getY(id)) * height,
            }))
            ctx.shadowBlur = 0
            ctx.beginPath()
            ctx.moveTo(points[0].x, points[0].y)
            ctx.lineTo(points[1].x, points[1].y)
            ctx.lineTo(points[2].x, points[2].y)
            ctx.closePath()

            ctx.fill()
            ctx.stroke()
        }
    }, [atlas, selectedMesh])

    return (
        <div className="min-h-screen bg-[#090b12] p-6 text-white">

            <div className="mx-auto max-w-7xl">

                <div className="mb-6">
                    <p className="text-sm uppercase tracking-[0.3em] text-red-400">
                        Innovance 5.0
                    </p>

                    <h1 className="mt-2 text-3xl font-bold">
                        BMW UV Atlas Inspector
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Select a mesh to inspect its UV coordinates
                        on the original BMW texture.
                    </p>
                </div>

                <div className="mb-5 rounded-xl border border-white/10 bg-white/5 p-4">

                    <label className="mb-2 block text-sm text-gray-300">
                        Select BMW mesh
                    </label>

                    <select
                        value={selectedName}
                        onChange={(event) =>
                            setSelectedName(event.target.value)
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#151925] p-3 text-white"
                    >
                        {meshes.map((entry) => (
                            <option
                                key={entry.name}
                                value={entry.name}
                            >
                                {entry.name}
                            </option>
                        ))}
                    </select>

                    <p className="mt-3 break-all text-xs text-gray-400">
                        {selectedName || 'Loading mesh...'}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        {meshes.length} UV-enabled meshes detected
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-lg bg-red-500/10 p-4 text-red-300">
                        {error}
                    </div>
                )}

                <div className="overflow-auto rounded-xl border border-white/10 bg-[#11141d] p-3">
                    {atlas ? (
                        <canvas
                            ref={canvasRef}
                            className="mx-auto block h-auto max-w-full"
                        />
                    ) : (
                        <div className="p-10 text-center text-gray-400">
                            Loading BMW texture atlas...
                        </div>
                    )}
                </div>

                <div className="mt-4 flex items-center gap-3 text-sm text-gray-400">
                    <span className="h-3 w-3 rounded-sm bg-red-500" />
                    Selected mesh UV triangles
                </div>

            </div>
        </div>
    )
}