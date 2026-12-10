"use client";

import React, { Component } from "react";
import { useProgress } from "@react-three/drei";
import { AlertTriangle } from "lucide-react";

export class BMWErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error.message || "Failed to load 3D model",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#06070a] p-6 text-center text-white">
          <AlertTriangle className="mb-3 h-10 w-10 text-amber-400" />
          <h2 className="text-lg font-bold">3D Model Could Not Be Loaded</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            {this.state.message}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function BMWLoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#06070a]/92">
      <p className="text-xs font-semibold tracking-[0.28em] text-zinc-400 uppercase">
        Loading 2023 BMW M Hybrid V8
      </p>
      <p className="mt-2 font-mono text-2xl font-bold text-blue-400">
        {progress.toFixed(0)}%
      </p>
    </div>
  );
}
