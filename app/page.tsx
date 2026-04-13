"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DepthScoreCard } from "@/components/DepthScoreCard";
import { HistoryList } from "@/components/HistoryList";
import { LivePitchCard } from "@/components/LivePitchCard";
import { PermissionBanner } from "@/components/PermissionBanner";
import { SessionSummaryCard } from "@/components/SessionSummaryCard";
import { WaveformCanvas } from "@/components/WaveformCanvas";
import {
  ANALYSIS_CONFIG,
  getNoteNameFromFrequency,
  setupMicrophoneAnalyzer,
  type AudioAnalyzerHandles,
  type PitchFrame,
} from "@/lib/audio";
import {
  DEFAULT_DEPTH_CONFIG,
  getDepthMetrics,
  type DepthMetrics,
} from "@/lib/scoring/depth";
import {
  buildPitchStats,
  createEmptySummary,
  type SessionSummary,
} from "@/lib/scoring/sessionStats";
import {
  deleteSessionHistory,
  loadSessionHistory,
  saveSessionHistory,
} from "@/lib/storage/history";
import type { HistorySession, PermissionState } from "@/types";

const formatError = (error: unknown) => {
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "Microphone permission was denied. Allow access in your browser settings to continue.";
  }

  if (error instanceof DOMException && error.name === "NotFoundError") {
    return "No microphone was found on this device.";
  }

  return "Microphone analysis is unavailable right now. Try Chrome, Edge, or Safari on a secure origin.";
};

export default function HomePage() {
  const [permissionState, setPermissionState] = useState<PermissionState>("idle");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [livePitch, setLivePitch] = useState<number | null>(null);
  const [noteName, setNoteName] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [waveform, setWaveform] = useState<Float32Array>(new Float32Array(ANALYSIS_CONFIG.sampleSize));
  const [sessionSummary, setSessionSummary] = useState<SessionSummary>(createEmptySummary());
  const [history, setHistory] = useState<HistorySession[]>(() => loadSessionHistory());

  const analyzerRef = useRef<AudioAnalyzerHandles | null>(null);
  const allFrameHistoryRef = useRef<PitchFrame[]>([]);

  useEffect(() => {
    return () => {
      analyzerRef.current?.cleanup();
      analyzerRef.current = null;
    };
  }, []);

  const depthMetrics: DepthMetrics = useMemo(
    () => getDepthMetrics(sessionSummary.averagePitch, DEFAULT_DEPTH_CONFIG),
    [sessionSummary.averagePitch],
  );

  const resetSessionState = () => {
    allFrameHistoryRef.current = [];
    setLivePitch(null);
    setNoteName(null);
    setConfidence(0);
    setSessionSummary(createEmptySummary());
    setWaveform(new Float32Array(ANALYSIS_CONFIG.sampleSize));
  };

  const stopAnalysis = (saveResult: boolean) => {
    analyzerRef.current?.cleanup();
    analyzerRef.current = null;
    setIsAnalyzing(false);

    const completedSummary = buildPitchStats(allFrameHistoryRef.current);
    setSessionSummary(completedSummary);

    if (saveResult && completedSummary.voicedSampleCount > 0) {
      const entry: HistorySession = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        summary: completedSummary,
        depthMetrics: getDepthMetrics(completedSummary.averagePitch, DEFAULT_DEPTH_CONFIG),
      };

      const nextHistory = saveSessionHistory(entry);
      setHistory(nextHistory);
    }
  };

  const handleFrame = (frame: PitchFrame) => {
    allFrameHistoryRef.current.push(frame);
    setWaveform(frame.waveform);
    setConfidence(frame.confidence);

    if (!frame.isVoiced || frame.pitchHz === null) {
      return;
    }

    const stats = buildPitchStats(allFrameHistoryRef.current);
    setSessionSummary(stats);
    setLivePitch(frame.pitchHz);
    setNoteName(getNoteNameFromFrequency(frame.pitchHz));
  };

  const startAnalysis = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setPermissionState("unsupported");
      setErrorMessage("This browser does not support live microphone analysis.");
      return;
    }

    setErrorMessage(null);
    setPermissionState("pending");
    analyzerRef.current?.cleanup();
    analyzerRef.current = null;
    resetSessionState();

    try {
      const handles = await setupMicrophoneAnalyzer({
        onFrame: handleFrame,
      });

      analyzerRef.current = handles;
      setPermissionState("granted");
      setIsAnalyzing(true);
    } catch (error) {
      setPermissionState("denied");
      setErrorMessage(formatError(error));
    }
  };

  const handleReset = () => {
    analyzerRef.current?.cleanup();
    analyzerRef.current = null;
    setIsAnalyzing(false);
    setPermissionState("idle");
    setErrorMessage(null);
    resetSessionState();
  };

  const handleDeleteHistory = (id: string) => {
    const nextHistory = deleteSessionHistory(id);
    setHistory(nextHistory);
  };

  return (
    <main className="min-h-screen px-6 py-8 md:px-10 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <section className="overflow-hidden rounded-[32px] border border-white/60 bg-white/70 p-8 shadow-panel backdrop-blur-xl md:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div className="space-y-5">
              <p className="inline-flex rounded-full border border-wave/20 bg-wave/10 px-3 py-1 text-sm font-medium text-wave">
                Privacy-first browser pitch analysis
              </p>
              <div className="space-y-4">
                <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-ink md:text-6xl">
                  Voice Depth Analyzer
                </h1>
                <p className="max-w-3xl text-base leading-7 text-slate-600 md:text-lg">
                  Measure live pitch from your microphone, estimate how deep the voice sounds in a
                  simple audio-analysis sense, and review a clean session summary. Audio stays in
                  your browser and is never uploaded.
                </p>
              </div>
              <div className="grid gap-3 text-sm text-slate-600 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4">
                  Current pitch, confidence, and live waveform.
                </div>
                <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4">
                  Configurable depth score based on average detected F0.
                </div>
                <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4">
                  Session history saved locally with delete controls.
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-wave/15 bg-gradient-to-br from-slate-950 via-slate-900 to-wave p-6 text-white shadow-panel">
              <p className="text-sm uppercase tracking-[0.24em] text-white/65">How it works</p>
              <div className="mt-4 space-y-4 text-sm leading-6 text-white/80">
                <p>
                  Fundamental frequency (F0) is the lowest repeating frequency in a voiced sound.
                  Lower average F0 usually reads as deeper; higher average F0 reads as brighter or
                  higher.
                </p>
                <p>
                  This tool does not infer gender, health, identity, or medical information. It only
                  summarizes detected pitch and a rough depth score.
                </p>
              </div>
            </div>
          </div>
        </section>

        <PermissionBanner permissionState={permissionState} errorMessage={errorMessage} />

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <LivePitchCard
              isAnalyzing={isAnalyzing}
              livePitch={livePitch}
              noteName={noteName}
              confidence={confidence}
              averagePitch={sessionSummary.averagePitch}
              minPitch={sessionSummary.minPitch}
              maxPitch={sessionSummary.maxPitch}
              voicedSampleCount={sessionSummary.voicedSampleCount}
              onStart={startAnalysis}
              onStop={() => stopAnalysis(true)}
              onReset={handleReset}
            />
            <WaveformCanvas waveform={waveform} isAnalyzing={isAnalyzing} />
          </div>

          <div className="space-y-6">
            <DepthScoreCard
              averagePitch={sessionSummary.averagePitch}
              depthMetrics={depthMetrics}
              isAnalyzing={isAnalyzing}
            />
            <SessionSummaryCard
              summary={sessionSummary}
              depthMetrics={depthMetrics}
              isAnalyzing={isAnalyzing}
            />
          </div>
        </section>

        <HistoryList history={history} onDelete={handleDeleteHistory} />
      </div>
    </main>
  );
}
