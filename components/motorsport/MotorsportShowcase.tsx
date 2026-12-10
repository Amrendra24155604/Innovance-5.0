"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Camera,
  Disc,
  Film,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sliders,
} from "lucide-react";
import { BMWScene } from "./3d/BMWScene";
import {
  CAMERA_PRESETS,
  SEQUENCE_DURATION_SECONDS,
  THEATRE_SCENE_MARKERS,
  type CameraPreset,
  type WheelMode,
} from "./config/sceneConfig";
import {
  getTheatreShowcase,
  onChange,
  toggleTheatreStudio,
} from "./animation/TheatreProject";
import type { BMWSceneReport } from "./hooks/useBMWModel";

export function MotorsportShowcase() {
  const [wheelMode, setWheelMode] = useState<WheelMode>("driving");
  const [headlightsEnabled, setHeadlightsEnabled] = useState(true);
  const [theatreActive, setTheatreActive] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [sequenceTime, setSequenceTime] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPreset>("threeQuarter");
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [report, setReport] = useState<BMWSceneReport | null>(null);
  const [showReport, setShowReport] = useState(false);

  const isDev = process.env.NODE_ENV === "development";

  // Start Theatre.js 5-scene cinematic sequence on mount & sync timeline position
  useEffect(() => {
    const { project, sheet } = getTheatreShowcase();
    let unsubPos: (() => void) | undefined;

    project.ready.then(() => {
      sheet.sequence.position = 0;
      sheet.sequence.play({ range: [0, SEQUENCE_DURATION_SECONDS] });
      unsubPos = onChange(sheet.sequence.pointer.position, (pos) => {
        setSequenceTime(pos);
        if (pos >= SEQUENCE_DURATION_SECONDS - 0.02) {
          setIsPlaying(false);
        }
      });
    });

    return () => {
      unsubPos?.();
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    const { sheet } = getTheatreShowcase();
    setTheatreActive(true);
    if (isPlaying) {
      sheet.sequence.pause();
      setIsPlaying(false);
    } else {
      if (sheet.sequence.position >= SEQUENCE_DURATION_SECONDS - 0.05) {
        sheet.sequence.position = 0;
      }
      sheet.sequence.play({ range: [0, SEQUENCE_DURATION_SECONDS] });
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const handleJumpToScene = useCallback((timeSeconds: number) => {
    const { sheet } = getTheatreShowcase();
    setTheatreActive(true);
    sheet.sequence.position = timeSeconds;
    sheet.sequence.play({ range: [0, SEQUENCE_DURATION_SECONDS] });
    setIsPlaying(true);
  }, []);

  const handleScrub = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    const { sheet } = getTheatreShowcase();
    setTheatreActive(true);
    sheet.sequence.pause();
    sheet.sequence.position = t;
    setSequenceTime(t);
    setIsPlaying(false);
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    const { sheet } = getTheatreShowcase();
    sheet.sequence.pause();
    setIsPlaying(false);
    setTheatreActive(false);
    setActivePreset(preset);
    setPresetTrigger((n) => n + 1);
  }, []);

  const handleUserOrbitStart = useCallback(() => {
    if (!theatreActive) return;
    const { sheet } = getTheatreShowcase();
    sheet.sequence.pause();
    setIsPlaying(false);
    setTheatreActive(false);
  }, [theatreActive]);

  const handleReset = useCallback(() => {
    const { sheet } = getTheatreShowcase();
    setTheatreActive(true);
    sheet.sequence.position = 0;
    sheet.sequence.play({ range: [0, SEQUENCE_DURATION_SECONDS] });
    setIsPlaying(true);
    setAutoRotate(false);
  }, []);

  const handleToggleStudio = useCallback(() => {
    const next = !studioOpen;
    setStudioOpen(next);
    void toggleTheatreStudio(next);
  }, [studioOpen]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#06070a] select-none">
      <BMWScene
        wheelMode={wheelMode}
        headlightsEnabled={headlightsEnabled}
        theatreActive={theatreActive}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        autoRotate={autoRotate}
        onUserOrbitStart={handleUserOrbitStart}
        onReportReady={setReport}
      />

      {/* Top-Left Brand Header */}
      <header className="pointer-events-none absolute top-4 left-4 z-10 sm:top-6 sm:left-7">
        <span className="text-[10px] font-semibold tracking-[0.26em] text-blue-400 uppercase sm:text-xs">
          Endurance Circuit · LMDh
        </span>
        <h1 className="mt-1 text-xl font-black tracking-wide text-white sm:text-3xl">
          2023 BMW <span className="text-red-500">M HYBRID V8</span>
        </h1>
      </header>

      {/* Top-Right Controls: Wheel Mode, Headlights, Orbit, Studio (Dev), Reset */}
      <div className="absolute top-4 right-4 z-10 flex flex-wrap items-center justify-end gap-1.5 sm:top-6 sm:right-7 sm:gap-2">
        {/* Wheel Physics Mode Selector */}
        <div className="flex items-center rounded-full border border-white/15 bg-black/60 p-0.5 backdrop-blur-md">
          <Disc className="mr-1 ml-2 h-3.5 w-3.5 text-zinc-400" />
          {(["stationary", "idle", "driving"] as WheelMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWheelMode(mode)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                wheelMode === mode
                  ? "bg-white text-black"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setHeadlightsEnabled((v) => !v)}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
            headlightsEnabled
              ? "border-sky-400/70 bg-sky-500/20 text-white"
              : "border-white/15 bg-black/55 text-zinc-300"
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Lights</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (theatreActive) handleUserOrbitStart();
            setAutoRotate((v) => !v);
          }}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
            !theatreActive && autoRotate
              ? "border-blue-500/70 bg-blue-500/20 text-white"
              : "border-white/15 bg-black/55 text-zinc-300"
          }`}
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Orbit</span>
        </button>

        {isDev && (
          <button
            type="button"
            onClick={handleToggleStudio}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
              studioOpen
                ? "border-amber-400/70 bg-amber-500/20 text-amber-200"
                : "border-white/15 bg-black/55 text-zinc-300"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Studio</span>
          </button>
        )}

        {report && (
          <button
            type="button"
            onClick={() => setShowReport((v) => !v)}
            className="rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-semibold text-zinc-300 backdrop-blur-md transition hover:border-white/40"
          >
            Specs
          </button>
        )}

        <button
          type="button"
          onClick={handleReset}
          title="Replay Cinematic Sequence"
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-semibold text-zinc-200 backdrop-blur-md transition hover:border-white/40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Replay</span>
        </button>
      </div>

      {/* Collapsible Programmatic GLB Scene Report */}
      {showReport && report && (
        <aside className="absolute top-20 right-4 z-10 w-72 rounded-2xl border border-white/15 bg-black/80 p-4 text-xs text-zinc-300 backdrop-blur-xl sm:right-7">
          <div className="mb-2 flex items-center justify-between font-bold text-white">
            <span>GLB Inspection Report</span>
            <span className="font-mono text-[10px] text-blue-400">
              {report.totalNodes} nodes · {report.totalMeshes} meshes
            </span>
          </div>
          <p className="text-[11px] text-zinc-400">
            Dimensions: {report.dimensions.join("m × ")}m
          </p>
          <div className="mt-2 space-y-1 border-t border-white/10 pt-2">
            {report.wheels.map((w) => (
              <div key={w.name} className="flex justify-between font-mono text-[10px]">
                <span className="text-zinc-300">{w.name}</span>
                <span className="text-zinc-400">r={w.radius}m</span>
              </div>
            ))}
          </div>
        </aside>
      )}

      {/* Bottom Controls: Theatre.js 5-Scene Timeline + Manual Camera Presets */}
      <div className="absolute bottom-3 left-1/2 z-10 flex w-[94vw] max-w-3xl -translate-x-1/2 flex-col items-center gap-2 sm:bottom-5">
        {/* Theatre.js Cinematic Sequence Bar */}
        <div className="flex w-full flex-col gap-1.5 rounded-2xl border border-white/15 bg-black/70 px-3 py-2 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-black transition hover:bg-zinc-200"
              aria-label={isPlaying ? "Pause sequence" : "Play sequence"}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[1px]" />
              )}
            </button>

            <input
              type="range"
              min={0}
              max={SEQUENCE_DURATION_SECONDS}
              step={0.05}
              value={sequenceTime}
              onChange={handleScrub}
              aria-label="Theatre.js timeline scrubber"
              className="h-1.5 w-full cursor-pointer accent-blue-500"
            />

            <span className="w-12 shrink-0 text-right font-mono text-[11px] text-zinc-400">
              {sequenceTime.toFixed(1)}s
            </span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            <Film className="mr-1 h-3.5 w-3.5 shrink-0 text-blue-400" />
            {THEATRE_SCENE_MARKERS.map((scene) => {
              const isCurrent =
                theatreActive &&
                sequenceTime >= scene.timeSeconds &&
                sequenceTime < scene.timeSeconds + 3.4;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleJumpToScene(scene.timeSeconds)}
                  className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                    isCurrent
                      ? "bg-blue-600/80 text-white"
                      : "text-zinc-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {scene.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Manual Camera Angle Presets */}
        <nav
          aria-label="Camera Views"
          className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/65 p-1 backdrop-blur-xl"
        >
          <span className="hidden items-center pr-1 pl-2.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase md:flex">
            <Camera className="mr-1.5 h-3.5 w-3.5 text-blue-400" />
            Orbit
          </span>
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectPreset(key)}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition sm:px-3.5 ${
                !theatreActive && activePreset === key
                  ? "bg-blue-600 text-white"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
