'use client'

import { Text } from '@react-three/drei'

function SideBranding({
    side,
}: {
    side: 'left' | 'right'
}) {
    const isRight = side === 'right'

    // Actual door surface coordinates from DoorInspector
    const position: [number, number, number] = [
        isRight ? 0.509 : -0.494,
        0.805,
        -0.35,
    ]

    return (
        <group
            position={position}
            rotation={[
                0,
                isRight ? Math.PI / 2 : -Math.PI / 2,
                0,
            ]}
        >
            {/* Small upper label */}
            <Text
                position={[0, 0.075, 0.002]}
                fontSize={0.038}
                fontWeight="bold"
                letterSpacing={0.16}
                anchorX="center"
                anchorY="middle"
                color="#DCE8F5"
                outlineWidth={0.0008}
                outlineColor="#101827"
            >
                IoT LABS
            </Text>

            {/* Main brand name */}
            <Text
                position={[-0.005, 0.005, 0.003]}
                fontSize={0.082}
                fontWeight="bold"
                letterSpacing={0.015}
                anchorX="center"
                anchorY="middle"
                color="#F5F7FC"
                outlineWidth={0.001}
                outlineColor="#15243B"
            >
                INNOVANCE
            </Text>

            {/* 5.0 accent */}
            <Text
                position={[0.205, -0.075, 0.004]}
                fontSize={0.047}
                fontWeight="bold"
                letterSpacing={0.025}
                anchorX="center"
                anchorY="middle"
                color="#318BFF"
            >
                5.0
            </Text>

            {/* Red racing stripe */}
            <mesh
                position={[-0.01, -0.085, 0.004]}
                rotation={[0, 0, -0.08]}
            >
                <planeGeometry args={[0.35, 0.006]} />
                <meshBasicMaterial
                    color="#C51D3A"
                    toneMapped={false}
                />
            </mesh>

            {/* Blue racing stripe */}
            <mesh
                position={[0.18, -0.085, 0.004]}
                rotation={[0, 0, -0.08]}
            >
                <planeGeometry args={[0.10, 0.006]} />
                <meshBasicMaterial
                    color="#287BFF"
                    toneMapped={false}
                />
            </mesh>
        </group>
    )
}

export default function CarBranding() {
    return (
        <group>
            <SideBranding side="left" />
            <SideBranding side="right" />
        </group>
    )
}