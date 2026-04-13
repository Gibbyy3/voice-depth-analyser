import { ANALYSIS_CONFIG } from "./config";

export type DetectionResult = {
  pitchHz: number | null;
  clarity: number;
  rms: number;
  isVoiced: boolean;
};

const computeRms = (buffer: Float32Array) => {
  let sum = 0;

  for (let index = 0; index < buffer.length; index += 1) {
    const value = buffer[index];
    sum += value * value;
  }

  return Math.sqrt(sum / buffer.length);
};

export const detectPitch = (
  buffer: Float32Array,
  sampleRate: number,
  minimumFrequencyHz = ANALYSIS_CONFIG.minimumFrequencyHz,
  maximumFrequencyHz = ANALYSIS_CONFIG.maximumFrequencyHz,
): DetectionResult => {
  const rms = computeRms(buffer);

  if (rms < ANALYSIS_CONFIG.minimumRms) {
    return { pitchHz: null, clarity: 0, rms, isVoiced: false };
  }

  const minLag = Math.floor(sampleRate / maximumFrequencyHz);
  const maxLag = Math.floor(sampleRate / minimumFrequencyHz);
  let bestCorrelation = 0;
  let bestLag = -1;
  let zeroLag = 0;

  for (let index = 0; index < buffer.length; index += 1) {
    zeroLag += buffer[index] * buffer[index];
  }

  if (zeroLag === 0) {
    return { pitchHz: null, clarity: 0, rms, isVoiced: false };
  }

  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let correlation = 0;

    for (let index = 0; index < buffer.length - lag; index += 1) {
      correlation += buffer[index] * buffer[index + lag];
    }

    const normalized = correlation / zeroLag;

    if (normalized > bestCorrelation) {
      bestCorrelation = normalized;
      bestLag = lag;
    }
  }

  if (bestLag === -1 || bestCorrelation < 0.55) {
    return { pitchHz: null, clarity: bestCorrelation, rms, isVoiced: false };
  }

  const refinedLag = refinePeakLag(buffer, bestLag);
  const pitchHz = sampleRate / refinedLag;

  if (!Number.isFinite(pitchHz) || pitchHz < minimumFrequencyHz || pitchHz > maximumFrequencyHz) {
    return { pitchHz: null, clarity: bestCorrelation, rms, isVoiced: false };
  }

  return {
    pitchHz,
    clarity: Math.min(1, Math.max(0, bestCorrelation)),
    rms,
    isVoiced: true,
  };
};

const refinePeakLag = (buffer: Float32Array, bestLag: number) => {
  const lagMinus = Math.max(1, bestLag - 1);
  const lagPlus = Math.min(buffer.length - 1, bestLag + 1);
  const c0 = autoCorrelationAtLag(buffer, lagMinus);
  const c1 = autoCorrelationAtLag(buffer, bestLag);
  const c2 = autoCorrelationAtLag(buffer, lagPlus);
  const denominator = c0 - 2 * c1 + c2;

  if (denominator === 0) {
    return bestLag;
  }

  const shift = 0.5 * (c0 - c2) / denominator;
  return bestLag + shift;
};

const autoCorrelationAtLag = (buffer: Float32Array, lag: number) => {
  let correlation = 0;

  for (let index = 0; index < buffer.length - lag; index += 1) {
    correlation += buffer[index] * buffer[index + lag];
  }

  return correlation;
};
