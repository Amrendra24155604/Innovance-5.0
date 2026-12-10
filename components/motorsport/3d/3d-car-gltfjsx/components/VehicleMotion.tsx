'use client'

import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useRef,
    type ReactNode,
    type MutableRefObject,
} from 'react'

import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export type VehicleMotionState = {
    speed: number
    throttle: number
    brake: number
    steering: number

    yaw: number
    acceleration: number
    lateralAcceleration: number

    x: number
    z: number

    isDrifting: boolean

    keys: Record<string, boolean>
}

const MotionContext =
    createContext<MutableRefObject<VehicleMotionState> | null>(null)


export function useVehicleMotion() {
    const value = useContext(MotionContext)

    if (!value) {
        throw new Error(
            'useVehicleMotion must be used inside VehicleMotionProvider'
        )
    }

    return value
}


export function VehicleMotionProvider({
    children,
}: {
    children: ReactNode
}) {
    const motion = useRef<VehicleMotionState>({
        speed: 0,
        throttle: 0,
        brake: 0,
        steering: 0,

        yaw: 0,
        acceleration: 0,
        lateralAcceleration: 0,

        x: 0,
        z: 0,

        isDrifting: false,

        keys: {},
    })

    useEffect(() => {
        const controlledKeys = [
            'w',
            'a',
            's',
            'd',
            'arrowup',
            'arrowdown',
            'arrowleft',
            'arrowright',
            ' ',
        ]

        const isTyping = (target: EventTarget | null) => {
            if (!(target instanceof HTMLElement)) return false

            return (
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.tagName === 'SELECT' ||
                target.isContentEditable
            )
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            const key = event.key.toLowerCase()

            if (!controlledKeys.includes(key)) return
            if (isTyping(event.target)) return

            event.preventDefault()
            motion.current.keys[key] = true
        }

        const handleKeyUp = (event: KeyboardEvent) => {
            const key = event.key.toLowerCase()

            motion.current.keys[key] = false
        }

        const handleBlur = () => {
            motion.current.keys = {}
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)
        window.addEventListener('blur', handleBlur)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
            window.removeEventListener('blur', handleBlur)
        }
    }, [])

    const value = useMemo(() => motion, [])

    return (
        <MotionContext.Provider value={value}>
            {children}
        </MotionContext.Provider>
    )
}


/**
 * Updates vehicle physics using keyboard input.
 *
 * W / Arrow Up     = Accelerate
 * S / Arrow Down   = Reverse
 * A / Arrow Left   = Steer left
 * D / Arrow Right  = Steer right
 * Space            = Handbrake
 */

export function VehicleMotionEngine() {
    const motion = useVehicleMotion()

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05)

        const state = motion.current
        const keys = state.keys

        const forward = !!(keys.w || keys.arrowup)
        const reverse = !!(keys.s || keys.arrowdown)

        const left = !!(keys.a || keys.arrowleft)
        const right = !!(keys.d || keys.arrowright)

        const handbrake = !!keys[' ']

        // Throttle and brake
        state.throttle = forward ? 1 : 0
        state.brake = handbrake || reverse ? 1 : 0

        // Smooth steering
        const targetSteering =
            (left ? 1 : 0) - (right ? 1 : 0)

        state.steering = THREE.MathUtils.damp(
            state.steering,
            targetSteering,
            5,
            dt
        )

        // Target vehicle speed
        let targetSpeed = 0

        if (forward) {
            targetSpeed = 12
        } else if (reverse) {
            targetSpeed = -3
        }

        const oldSpeed = state.speed

        // Different response for acceleration and braking
        const response = handbrake
            ? 8
            : reverse
                ? 5
                : targetSpeed === 0
                    ? 1.8
                    : 2.4

        state.speed = THREE.MathUtils.damp(
            state.speed,
            targetSpeed,
            response,
            dt
        )

        // Longitudinal acceleration
        state.acceleration =
            (state.speed - oldSpeed) / Math.max(dt, 0.0001)

        // Lateral acceleration
        state.lateralAcceleration =
            state.steering * Math.abs(state.speed) * 0.75

        // Steering direction follows the direction of travel
        state.yaw +=
            state.steering *
            state.speed *
            0.055 *
            dt

        // Drift detection
        state.isDrifting =
            Math.abs(state.lateralAcceleration) > 4.2 &&
            Math.abs(state.speed) > 4 &&
            (
                handbrake ||
                Math.abs(state.steering) > 0.65
            )
    })

    return null
}


/**
 * Moves the complete vehicle assembly.
 *
 * Place BMWCar, CarWheels and VehicleEffects inside this rig.
 */

export function VehicleRig({
    children,
}: {
    children: ReactNode
}) {
    const group = useRef<THREE.Group>(null!)
    const motion = useVehicleMotion()

    useFrame((_, delta) => {
        if (!group.current) return

        const state = motion.current
        const dt = Math.min(delta, 0.05)

        // Move along the vehicle's local forward direction (-Z)
        group.current.position.x +=
            Math.sin(state.yaw) * state.speed * dt

        group.current.position.z -=
            Math.cos(state.yaw) * state.speed * dt

        // Apply vehicle heading
        group.current.rotation.y = state.yaw

        // Publish vehicle world position for other components
        state.x = group.current.position.x
        state.z = group.current.position.z
    })

    return (
        <group ref={group}>
            {children}
        </group>
    )
}