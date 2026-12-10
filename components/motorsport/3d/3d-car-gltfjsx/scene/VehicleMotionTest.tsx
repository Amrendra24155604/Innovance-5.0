'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
    Environment,
    ContactShadows,
    OrbitControls,
} from '@react-three/drei'

import * as THREE from 'three'

import { BMWCar } from '../generated/Car'
import { CarWheels } from '../components/CarWheels'
import { CarLights } from '../components/CarLights'

import {
    VehicleMotionProvider,
    VehicleMotionEngine,
    VehicleRig,
    useVehicleMotion,
} from '../components/VehicleMotion'


// --------------------------------------------------
// CAMERA TARGET - follows the moving vehicle
// --------------------------------------------------

function CameraTarget() {
    const motion = useVehicleMotion()
    const { camera, controls } = useThree()

    useFrame((_, delta) => {
        const state = motion.current

        const orbit = controls as any

        if (!orbit?.target) return

        const target = new THREE.Vector3(
            state.x,
            0.5,
            state.z
        )

        // Keep the camera's orbit target centred on the BMW.
        orbit.target.lerp(
            target,
            1 - Math.exp(-4 * delta)
        )

        orbit.update()
    })

    return null
}


// --------------------------------------------------
// DRIVING HUD
// --------------------------------------------------

function DrivingHUD() {
    const motion = useVehicleMotion()

    const [speed, setSpeed] = useState(0)
    const [steering, setSteering] = useState(0)
    const [status, setStatus] = useState('IDLE')
    const [throttle, setThrottle] = useState(0)
    const [brake, setBrake] = useState(0)

    useEffect(() => {
        const interval = window.setInterval(() => {
            const state = motion.current

            setSpeed(Math.abs(state.speed * 3.6))
            setSteering(state.steering * 100)
            setThrottle(state.throttle * 100)
            setBrake(state.brake * 100)

            setStatus(
                state.isDrifting
                    ? 'DRIFTING'
                    : state.brake > 0
                        ? 'BRAKING'
                        : state.throttle > 0
                            ? 'ACCELERATING'
                            : 'IDLE'
            )
        }, 50)

        return () => window.clearInterval(interval)
    }, [motion])

    return (
        <div className="absolute bottom-6 left-6 z-20 w-72 rounded-xl border border-white/15 bg-black/85 p-5 text-white shadow-2xl backdrop-blur-xl">

            <div className="text-xs font-semibold tracking-[0.3em] text-red-500">
                BMW MOTORSPORT
            </div>

            <div className="text-sm tracking-widest text-white/50">
                M HYBRID V8
            </div>

            <div className="mt-5 flex items-end gap-2">
                <span className="text-5xl font-bold tabular-nums">
                    {speed.toFixed(0)}
                </span>
                <span className="mb-2 text-sm text-white/50">
                    KM/H
                </span>
            </div>

            <div className="mt-5 space-y-3">

                <div>
                    <div className="mb-1 flex justify-between text-xs text-white/60">
                        <span>THROTTLE</span>
                        <span>{throttle.toFixed(0)}%</span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                            className="h-full rounded-full bg-green-500"
                            style={{ width: `${throttle}%` }}
                        />
                    </div>
                </div>

                <div>
                    <div className="mb-1 flex justify-between text-xs text-white/60">
                        <span>BRAKE</span>
                        <span>{brake.toFixed(0)}%</span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                            className="h-full rounded-full bg-red-500"
                            style={{ width: `${brake}%` }}
                        />
                    </div>
                </div>

                <div className="flex justify-between text-xs text-white/60">
                    <span>STEERING</span>
                    <span>{steering.toFixed(0)}%</span>
                </div>

            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
                <div className="text-xs tracking-widest text-white/50">
                    VEHICLE STATUS
                </div>

                <div className="mt-1 font-semibold tracking-widest text-red-400">
                    {status}
                </div>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4 text-xs leading-6 text-white/60">
                W / ↑ — ACCELERATE<br />
                S / ↓ — REVERSE<br />
                A / ← — STEER LEFT<br />
                D / → — STEER RIGHT<br />
                SPACE — HANDBRAKE
            </div>

        </div>
    )
}


// --------------------------------------------------
// INTERACTION HINT
// --------------------------------------------------

function InteractionHint() {
    return (
        <div className="absolute right-6 top-6 z-20 rounded-xl border border-white/10 bg-black/75 px-5 py-4 text-xs text-white/70 backdrop-blur-xl">
            <div className="mb-2 font-semibold tracking-[0.2em] text-red-400">
                CAMERA CONTROLS
            </div>

            <div>LEFT MOUSE — ROTATE</div>
            <div>SCROLL — ZOOM</div>
            <div>RIGHT MOUSE — PAN</div>

            <div className="mt-3 border-t border-white/10 pt-3 font-semibold tracking-widest text-green-400">
                SYSTEM READY
            </div>
        </div>
    )
}


// --------------------------------------------------
// MAIN SCENE
// --------------------------------------------------

export default function VehicleMotionTest() {
    return (
        <VehicleMotionProvider>

            <div className="relative h-screen w-full overflow-hidden bg-black">

                <Canvas
                    camera={{
                        position: [5, 3, 8],
                        fov: 40,
                        near: 0.1,
                        far: 1000,
                    }}
                    shadows
                >

                    <Suspense fallback={null}>

                        <ambientLight intensity={1} />

                        <directionalLight
                            position={[5, 8, 5]}
                            intensity={2}
                            castShadow
                        />

                        <VehicleMotionEngine />

                        <VehicleRig>
                            <BMWCar />
                            <CarWheels />
                            <CarLights />
                        </VehicleRig>

                        <Environment preset="city" />

                        <ContactShadows
                            position={[0, -0.5, 0]}
                            opacity={0.5}
                            blur={2}
                        />

                        <OrbitControls
                            makeDefault
                            enableDamping
                            dampingFactor={0.08}
                            enableRotate
                            rotateSpeed={0.8}
                            enableZoom
                            zoomSpeed={0.8}
                            enablePan
                            panSpeed={0.5}
                            minDistance={3}
                            maxDistance={25}
                            minPolarAngle={0.15}
                            maxPolarAngle={Math.PI / 2}
                            target={[0, 0.5, 0]}
                        />

                        <CameraTarget />

                    </Suspense>

                </Canvas>

                <DrivingHUD />

                <InteractionHint />

            </div>

        </VehicleMotionProvider>
    )
}