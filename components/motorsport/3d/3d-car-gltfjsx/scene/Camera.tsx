'use client'

import { useRef } from 'react'
import { CameraControls } from '@react-three/drei'

export default function Camera() {
    const cameraRef = useRef<CameraControls>(null)

    const views = {
        front: () => {
            cameraRef.current?.setLookAt(
                0, 2, 7,
                0, 0.5, 0,
                true
            )
        },

        rear: () => {
            cameraRef.current?.setLookAt(
                0, 2, -7,
                0, 0.5, 0,
                true
            )
        },

        side: () => {
            cameraRef.current?.setLookAt(
                7, 2, 0,
                0, 0.5, 0,
                true
            )
        },

        top: () => {
            cameraRef.current?.setLookAt(
                0, 9, 0.1,
                0, 0.5, 0,
                true
            )
        },

        closeup: () => {
            cameraRef.current?.setLookAt(
                2, 1.5, 3,
                0, 0.5, 0,
                true
            )
        }
    }

    return (
        <CameraControls
            ref={cameraRef}
            minDistance={2}
            maxDistance={15}
            smoothTime={0.8}
            makeDefault
        />
    )
}

export { Camera }