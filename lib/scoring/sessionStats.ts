import type { DepthCategory } from "./depth";

export type PitchPoint = {
  timeSeconds: number;
  pitchHz: number;
};

export type SessionSummary = {
  durationMs: number;
  averagePitch: number | null;
  medianPitch: number | null;
  minPitch: number | null;
  maxPitch: number | null;
  voicedSampleCount: number;
  pitchTimeline: PitchPoint[];
};

type PitchFrameLike = {
  timestamp: number;
  pitchHz: number | null;
  isVoiced: boolean;
};

export const createEmptySummary = (): SessionSummary => ({
  durationMs: 0,
  averagePitch: null,
  medianPitch: null,
  minPitch: null,
  maxPitch: null,
  voicedSampleCount: 0,
  pitchTimeline: [],
});

const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const median = (values: number[]) => {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
};

export const buildPitchStats = (frames: PitchFrameLike[]): SessionSummary => {
  if (frames.length === 0) {
    return createEmptySummary();
  }

  const voicedFrames = frames.filter(
    (frame): frame is PitchFrameLike & { pitchHz: number } => frame.isVoiced && frame.pitchHz !== null,
  );

  if (voicedFrames.length === 0) {
    return {
      ...createEmptySummary(),
      durationMs: Math.max(0, frames[frames.length - 1].timestamp - frames[0].timestamp),
    };
  }

  const pitches = voicedFrames.map((frame) => frame.pitchHz);
  const firstTimestamp = voicedFrames[0].timestamp;

  return {
    durationMs: Math.max(0, frames[frames.length - 1].timestamp - frames[0].timestamp),
    averagePitch: average(pitches),
    medianPitch: median(pitches),
    minPitch: Math.min(...pitches),
    maxPitch: Math.max(...pitches),
    voicedSampleCount: pitches.length,
    pitchTimeline: voicedFrames.map((frame) => ({
      timeSeconds: (frame.timestamp - firstTimestamp) / 1000,
      pitchHz: frame.pitchHz,
    })),
  };
};

export const formatDuration = (durationMs: number) => {
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export const categoryTone = (category: DepthCategory | "Insufficient Data") => {
  switch (category) {
    case "Very Deep":
      return "text-teal-700 bg-teal-50";
    case "Deep":
      return "text-cyan-700 bg-cyan-50";
    case "Medium":
      return "text-amber-700 bg-amber-50";
    case "High":
      return "text-orange-700 bg-orange-50";
    case "Very High":
      return "text-rose-700 bg-rose-50";
    default:
      return "text-slate-600 bg-slate-100";
  }
};
