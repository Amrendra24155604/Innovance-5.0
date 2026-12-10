"use client";

import React, { Component, Suspense, useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor, Preload } from "@react-three/drei";
import {
  Camera,
  Disc,
  Play,
  RotateCcw,
  RotateCw,
  AlertTriangle,
} from "lucide-react";
import { InnovanceF1Car } from "./InnovanceF1Car";
import { ShowroomEnvironment } from "./ShowroomEnvironment";
import { CameraRig, type CameraPreset } from "./CameraRig";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || "WebGL rendering error" };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#050608] p-6 text-center">
          <AlertTriangle className="mb-4 h-10 w-10 text-red-500" />
          <h2 className="text-xl font-bold tracking-wide text-white">
            3D WebGL Context Unavailable
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            {this.state.message}. Please ensure hardware acceleration or WebGL is
            enabled in your browser.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

const PRESET_LABELS: { id: CameraPreset; label: string }[] = [
  { id: "hero", label: "3/4 Front" },
  { id: "leftSide", label: "Left Side" },
  { id: "rightSide", label: "Right Side" },
  { id: "rearHero", label: "3/4 Rear" },
  { id: "top", label: "Top" },
  { id: "innovanceClose", label: "INNOVANCE 5.0" },
  { id: "iotClose", label: "IoT Labs" },
  { id: "frontWing", label: "Front Wing" },
];

export function F1Showcase() {
  const [activePreset, setActivePreset] = useState<CameraPreset>("hero");
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [introKey, setIntroKey] = useState(1);
  const [autoRotate, setAutoRotate] = useState(false);
  const [wheelSpin, setWheelSpin] = useState(true);
  const [introActive, setIntroActive] = useState(true);
  const [veilVisible, setVeilVisible] = useState(true);
  const [dpr, setDpr] = useState<number | [number, number]>([1, 1.5]);

  // Fade out dark opening veil right after mount / intro replay
  useEffect(() => {
    const timer = setTimeout(() => {
      setVeilVisible(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [introKey]);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    setActivePreset(preset);
    setPresetTrigger((n) => n + 1);
    setIntroActive(false);
  }, []);

  const handleReset = useCallback(() => {
    setActivePreset("hero");
    setPresetTrigger((n) => n + 1);
    setAutoRotate(true);
    setIntroActive(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setVeilVisible(true);
    setAutoRotate(false);
    setActivePreset("hero");
    setIntroActive(true);
    setIntroKey((k) => k + 1);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroActive(false);
    setAutoRotate(true);
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#050608] select-none">
      {/* 3D WebGL Canvas */}
      <WebGLErrorBoundary>
        <Canvas
          shadows="percentage"
          dpr={dpr}
          camera={{ position: [-1.5, 0.55, 4.7], fov: 42, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#050608] p-6 text-center text-sm text-zinc-400">
              WebGL is not supported on this device.
            </div>
          }
        >
          <PerformanceMonitor
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr([1, 1.5])}
            flipflops={3}
          />
          <Suspense fallback={null}>
            <ShowroomEnvironment introKey={introKey} />
            <InnovanceF1Car wheelSpin={wheelSpin} />
            <CameraRig
              activePreset={activePreset}
              presetTrigger={presetTrigger}
              introKey={introKey}
              autoRotate={autoRotate && !introActive}
              onIntroComplete={handleIntroComplete}
            />
            <Preload all />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>

      {/* Dark Opening Sequence Veil */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 bg-[#050608] transition-opacity duration-1000 ${
          veilVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Top-Left Brand Header */}
      <header className="pointer-events-none absolute top-4 left-4 z-10 sm:top-6 sm:left-7">
        <div className="flex items-center gap-2.5">
          <div className="flex h-3 items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-[#e10600] shadow-[0_0_8px_#e10600]" />
            <span className="h-3 w-2 rounded-full bg-[#ffd400] shadow-[0_0_8px_#ffd400]" />
            <span className="h-3 w-1.5 rounded-full bg-[#ffffff] shadow-[0_0_6px_#ffffff]" />
            <span className="h-3 w-1.5 rounded-full bg-[#0088ff] shadow-[0_0_8px_#0088ff]" />
          </div>
          <span className="text-[10px] font-semibold tracking-[0.28em] text-zinc-400 uppercase sm:text-xs">
            IoT Labs · Motorsport Division
          </span>
        </div>
        <h1 className="mt-1 text-xl font-black italic tracking-wider text-white sm:text-3xl">
          INNOVANCE <span className="text-[#ffd000]">5.0</span>
        </h1>
        <p className="mt-0.5 text-[11px] font-medium tracking-[0.18em] text-zinc-400 uppercase sm:text-xs">
          Speed · Precision · Engineering · Innovation
        </p>
      </header>

      {/* Top-Right Action Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-wrap items-center justify-end gap-2 sm:top-6 sm:right-7">
        <button
          type="button"
          onClick={handleReplayIntro}
          title="Replay Opening Reveal"
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-semibold text-zinc-200 backdrop-blur-md transition hover:border-red-500/60 hover:bg-black/80 hover:text-white active:scale-95"
        >
          <Play className="h-3.5 w-3.5 text-[#ffd000]" />
          <span className="hidden sm:inline">Reveal</span>
        </button>

        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          title="Toggle Auto-Rotate"
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition active:scale-95 ${
            autoRotate
              ? "border-[#0088ff]/70 bg-[#0088ff]/20 text-white"
              : "border-white/15 bg-black/55 text-zinc-300 hover:border-white/35"
          }`}
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoRotate ? "animate-spin" : ""}`} style={{ animationDuration: "5s" }} />
          <span className="hidden sm:inline">Orbit</span>
        </button>

        <button
          type="button"
          onClick={() => setWheelSpin((v) => !v)}
          title="Toggle Wheel Rotation"
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition active:scale-95 ${
            wheelSpin
              ? "border-[#ffd000]/60 bg-[#ffd000]/15 text-[#ffd000]"
              : "border-white/15 bg-black/55 text-zinc-300 hover:border-white/35"
          }`}
        >
          <Disc className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Wheels</span>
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

      {/* Bottom Camera Angle Bar */}
      <nav
        aria-label="Camera Angles"
        className="absolute bottom-4 left-1/2 z-10 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/65 p-1.5 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:gap-1"
      >
        <span className="hidden items-center pl-2.5 pr-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase md:flex">
          <Camera className="mr-1.5 h-3.5 w-3.5 text-[#c81020]" />
          Cam
        </span>
        {PRESET_LABELS.map((preset) => {
          const isActive = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition sm:px-4 ${
                isActive
                  ? "bg-gradient-to-r from-[#b80c18] to-[#e01526] text-white shadow-[0_0_14px_rgba(200,16,32,0.55)]"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom-Right Interaction Hint */}
      <div className="pointer-events-none absolute right-6 bottom-7 z-10 hidden text-[11px] font-medium tracking-wider text-zinc-500 uppercase lg:block">
        Drag to rotate · Scroll to zoom
      </div>
    </div>
  );
}
