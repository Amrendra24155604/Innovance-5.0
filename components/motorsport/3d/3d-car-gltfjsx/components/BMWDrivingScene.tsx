'use client'

import { Suspense, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment } from '@react-three/drei'
import { VehicleMotionProvider, VehicleRig, VehicleMotionEngine } from './VehicleMotion'
import { VehicleEffects } from './VehicleEffects'
import CinematicCamera from './CinematicCamera'
import Suspension from './Suspension'

/**
 * Pass your existing BMWCar component as car.
 * Keep the ground/road in the scene, at the same Y level as the tyre contact patches.
 */
export default function BMWDrivingScene({ car }: { car: ReactNode }) {
    return (
        <VehicleMotionProvider>
            <div className="h-screen w-full">
                <Canvas camera={{ position: [0, 2.7, 8], fov: 42 }} shadows>
                    <Suspense fallback={null}>
                        <VehicleMotionEngine />
                        <ambientLight intensity={0.45} />
                        <directionalLight position={[5, 8, 5]} intensity={1.8} castShadow />

                        <VehicleRig>
                            <Suspension>
                                {car}
                            </Suspension>
                            <VehicleEffects />
                        </VehicleRig>

                        <Environment preset="city" />
                        <ContactShadows position={[0, 0, 0]} opacity={0.45} blur={2.5} />

                        <CinematicCamera />
                    </Suspense>
                </Canvas>
            </div>
        </VehicleMotionProvider>
    )
}
