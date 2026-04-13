export const ANALYSIS_CONFIG = {
  sampleSize: 2048,
  smoothingWindow: 5,
  minimumRms: 0.015,
  minimumFrequencyHz: 70,
  maximumFrequencyHz: 350,
  historyLimit: 240,
} as const;
