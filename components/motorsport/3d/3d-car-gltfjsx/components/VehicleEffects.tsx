'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useVehicleMotion } from './VehicleMotion'

function Headlights() {
    const leftTarget = useMemo(() => new THREE.Object3D(), [])
    const rightTarget = useMemo(() => new THREE.Object3D(), [])

    return (
        <group>
            <primitive object={leftTarget} position={[-0.83, 0.35, -12]} />
            <primitive object={rightTarget} position={[0.845, 0.35, -12]} />
            <spotLight position={[-0.83, 0.39, -2.25]} target={leftTarget}
                color="#dff4ff" intensity={115} distance={22} angle={0.34}
                penumbra={0.7} decay={2} />
            <spotLight position={[0.845, 0.39, -2.25]} target={rightTarget}
                color="#dff4ff" intensity={115} distance={22} angle={0.34}
                penumbra={0.7} decay={2} />
            <mesh position={[-0.83, 0.39, -2.34]}>
                <sphereGeometry args={[0.045, 16, 16]} />
                <meshBasicMaterial color="#eafaff" toneMapped={false} />
            </mesh>
            <mesh position={[0.845, 0.39, -2.33]}>
                <sphereGeometry args={[0.045, 16, 16]} />
                <meshBasicMaterial color="#eafaff" toneMapped={false} />
            </mesh>
        </group>
    )
}

function BrakeLights() {
    const motion = useVehicleMotion()
    const left = useRef<THREE.MeshBasicMaterial>(null!)
    const right = useRef<THREE.MeshBasicMaterial>(null!)

    useFrame(() => {
        const braking = motion.current.brake > 0 || motion.current.acceleration < -1.2
        const color = braking ? '#ff1010' : '#741010'
        left.current?.color.set(color)
        right.current?.color.set(color)
    })

    return (
        <group>
            <mesh position={[-0.72, 0.74, 2.47]}>
                <boxGeometry args={[0.43, 0.075, 0.025]} />
                <meshBasicMaterial ref={left} color="#741010" toneMapped={false} />
            </mesh>
            <mesh position={[0.73, 0.74, 2.47]}>
                <boxGeometry args={[0.43, 0.075, 0.025]} />
                <meshBasicMaterial ref={right} color="#741010" toneMapped={false} />
            </mesh>
            <pointLight position={[-0.72, 0.74, 2.55]} color="#ff1010" intensity={2} distance={3} />
            <pointLight position={[0.73, 0.74, 2.55]} color="#ff1010" intensity={2} distance={3} />
        </group>
    )
}

function makeTreadTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 512
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, 256, 512)

    const block = (x: number, y: number, angle: number) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(angle)
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.moveTo(-20, -24)
        ctx.lineTo(13, -24)
        ctx.lineTo(22, -10)
        ctx.lineTo(22, 17)
        ctx.lineTo(-13, 24)
        ctx.lineTo(-22, 8)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
    }

    for (let y = 0; y < 560; y += 64) {
        block(45, y, -0.55)
        block(211, y + 32, 0.55)
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.moveTo(128, y + 3)
        ctx.lineTo(96, y + 27)
        ctx.lineTo(108, y + 40)
        ctx.lineTo(128, y + 25)
        ctx.lineTo(148, y + 40)
        ctx.lineTo(160, y + 27)
        ctx.closePath()
        ctx.fill()
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapT = THREE.RepeatWrapping
    texture.colorSpace = THREE.NoColorSpace
    texture.anisotropy = 8
    return texture
}

function TyreTrails() {
    const motion = useVehicleMotion()
    const left = useRef<THREE.MeshBasicMaterial>(null!)
    const right = useRef<THREE.MeshBasicMaterial>(null!)
    const texture = useMemo(makeTreadTexture, [])

    useFrame((_, delta) => {
        const moving = Math.abs(motion.current.speed) > 0.8
        const amount = moving ? Math.abs(motion.current.speed) * 0.045 : 0
        if (left.current?.map) left.current.map.offset.y -= delta * amount
        if (right.current?.map) right.current.map.offset.y -= delta * amount
        if (left.current) left.current.opacity = moving ? 0.78 : 0
        if (right.current) right.current.opacity = moving ? 0.78 : 0
    })

    return (
        <group position={[0, 0.025, 0]}>
            <mesh position={[-0.88, 0, 5.5]} rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.36, 8]} />
                <meshBasicMaterial ref={left} map={texture} color="#242629"
                    transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <mesh position={[0.88, 0, 5.5]} rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.36, 8]} />
                <meshBasicMaterial ref={right} map={texture} color="#242629"
                    transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
        </group>
    )
}

function DriftSmoke() {
    const motion = useVehicleMotion()
    const points = useRef<THREE.Points>(null!)
    const count = 90

    const { positions, velocities, sizes } = useMemo(() => {
        const positions = new Float32Array(count * 3)
        const velocities = new Float32Array(count * 3)
        const sizes = new Float32Array(count)
        for (let i = 0; i < count; i++) {
            positions[i * 3 + 1] = -100
            sizes[i] = 0.25 + Math.random() * 0.35
        }
        return { positions, velocities, sizes }
    }, [])

    useFrame((_, delta) => {
        if (!points.current) return
        const s = motion.current
        const dt = Math.min(delta, 0.04)
        const attr = points.current.geometry.attributes.position as THREE.BufferAttribute

        for (let i = 0; i < count; i++) {
            const j = i * 3
            if (s.isDrifting && Math.random() < 0.22) {
                positions[j] = (Math.random() - 0.5) * 1.8
                positions[j + 1] = 0.12 + Math.random() * 0.15
                positions[j + 2] = 1.65 + Math.random() * 0.5
                velocities[j] = (Math.random() - 0.5) * 0.8 - s.steering * 0.4
                velocities[j + 1] = 0.25 + Math.random() * 0.5
                velocities[j + 2] = 0.5 + Math.random() * 0.7
            }
            if (positions[j + 1] > -50) {
                positions[j] += velocities[j] * dt
                positions[j + 1] += velocities[j + 1] * dt
                positions[j + 2] += velocities[j + 2] * dt
                if (positions[j + 1] > 2.2) positions[j + 1] = -100
            }
        }

        attr.needsUpdate = true
        points.current.geometry.computeBoundingSphere()
        const material = points.current.material as THREE.PointsMaterial
        material.opacity = s.isDrifting ? 0.38 : 0
    })

    return (
        <points ref={points}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial color="#c9cdd1" size={0.42} transparent opacity={0}
                depthWrite={false} sizeAttenuation />
        </points>
    )
}

export function VehicleEffects() {
    return (
        <>
            <Headlights />
            <BrakeLights />
            <TyreTrails />
            <DriftSmoke />
        </>
    )
}
