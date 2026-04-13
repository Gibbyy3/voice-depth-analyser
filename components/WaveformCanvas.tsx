"use client";

import { useEffect, useRef } from "react";
import { Panel } from "./Panel";

type WaveformCanvasProps = {
  waveform: Float32Array;
  isAnalyzing: boolean;
};

export function WaveformCanvas({ waveform, isAnalyzing }: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const { width, height } = canvas;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#020617";
    context.fillRect(0, 0, width, height);

    context.lineWidth = 2;
    context.strokeStyle = isAnalyzing ? "#2dd4bf" : "#475569";
    context.beginPath();

    for (let index = 0; index < waveform.length; index += 1) {
      const x = (index / (waveform.length - 1)) * width;
      const y = ((waveform[index] + 1) / 2) * height;

      if (index === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }

    context.stroke();
  }, [isAnalyzing, waveform]);

  return (
    <Panel eyebrow="Waveform" title="Live Input Shape">
      <div className="space-y-4">
        <div className="overflow-hidden rounded-[24px] border border-slate-200">
          <canvas ref={canvasRef} width={920} height={220} className="h-[220px] w-full" />
        </div>
        <p className="text-sm text-slate-500">
          The waveform helps you see when the input is active, steady, or clipped.
        </p>
      </div>
    </Panel>
  );
}
