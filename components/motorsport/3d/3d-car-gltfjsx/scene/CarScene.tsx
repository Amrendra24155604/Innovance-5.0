'use client'

import { Suspense, useCallback, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, ContactShadows } from '@react-three/drei'
import { Camera, RotateCcw, RotateCw } from 'lucide-react'
import CarUnderglow from '../components/CarUnderglow'
import StudioLighting from '../components/StudioLighting'
import CarSmoke from '../components/CarSmoke'
import WheelInspector from '../utils/WheelInspector'
import LightSweep from '../components/LightSweep'
import LightInspector from '../utils/LightInspector'
import { CarLights } from '../components/CarLights'
import { TyreTrails } from '../components/TyreTrails'
import { CarWheels } from '../components/CarWheels'
import { BMWCar } from '../generated/Car'
import CarCameraControls, {
  BMW_PREVIEW_PRESETS,
  type BMWPreviewPreset,
} from '../components/CarCameraControls'

export default function CarScene() {
  const [activePreset, setActivePreset] = useState<BMWPreviewPreset>('hero')
  const [presetTrigger, setPresetTrigger] = useState(0)
  const [autoRotate, setAutoRotate] = useState(false)

  const handleSelectPreset = useCallback((preset: BMWPreviewPreset) => {
    setActivePreset(preset)
    setPresetTrigger((n) => n + 1)
  }, [])

  const handleReset = useCallback(() => {
    setActivePreset('hero')
    setPresetTrigger((n) => n + 1)
    setAutoRotate(false)
  }, [])

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#06070a] select-none">
      <Canvas
        camera={{
          position: [4.6, 1.8, -4.8],
          fov: 40,
        }}
        dpr={[1, 1.5]}
        shadows
      >
        <Suspense fallback={null}>
          <LightInspector />
          <WheelInspector />

          <StudioLighting />
          <LightSweep />
          <BMWCar />
          <CarUnderglow />
          <CarWheels />
          <CarSmoke />
          <TyreTrails />
          <CarLights />

          <Environment preset="city" />

          <ContactShadows position={[0, -0.5, 0]} opacity={0.5} blur={2} />

          <CarCameraControls
            activePreset={activePreset}
            presetTrigger={presetTrigger}
            autoRotate={autoRotate}
          />
        </Suspense>
      </Canvas>

      {/* Top-Right Action Controls */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 sm:top-6 sm:right-7">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          title="Toggle Auto-Rotate"
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition active:scale-95 ${
            autoRotate
              ? 'border-blue-500/70 bg-blue-500/20 text-white'
              : 'border-white/15 bg-black/55 text-zinc-300 hover:border-white/35'
          }`}
        >
          <RotateCw
            className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`}
            style={{ animationDuration: '5s' }}
          />
          <span className="hidden sm:inline">Orbit</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          title="Reset Camera"
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-semibold text-zinc-200 backdrop-blur-md transition hover:border-white/40 hover:bg-black/80 active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Bottom Camera & Part-Inspection Bar */}
      <nav
        aria-label="BMW Preview Camera & Part Views"
        className="absolute bottom-4 left-1/2 z-10 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/65 p-1.5 shadow-2xl backdrop-blur-xl sm:bottom-6"
      >
        <span className="hidden items-center pr-1 pl-2.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase md:flex">
          <Camera className="mr-1.5 h-3.5 w-3.5 text-blue-400" />
          Cam
        </span>
        {(Object.keys(BMW_PREVIEW_PRESETS) as BMWPreviewPreset[]).map((key) => {
          const isActive = activePreset === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectPreset(key)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition sm:px-3.5 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_0_14px_rgba(37,99,235,0.55)]'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {BMW_PREVIEW_PRESETS[key].label}
            </button>
          )
        })}
      </nav>

      {/* Bottom-Right Interaction Hint */}
      <div className="pointer-events-none absolute right-6 bottom-7 z-10 hidden text-[11px] font-medium tracking-wider text-zinc-500 uppercase lg:block">
        Drag to rotate · Scroll to zoom
      </div>
    </div>
  )
}
