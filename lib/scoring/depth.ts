export type DepthCategory = "Very Deep" | "Deep" | "Medium" | "High" | "Very High";

export type DepthThreshold = {
  maxHz: number;
  category: DepthCategory;
};

export type DepthConfig = {
  minScoreHz: number;
  maxScoreHz: number;
  thresholds: DepthThreshold[];
};

export type DepthMetrics = {
  score: number | null;
  category: DepthCategory | "Insufficient Data";
  helperText: string;
};

export const DEFAULT_DEPTH_CONFIG: DepthConfig = {
  minScoreHz: 80,
  maxScoreHz: 260,
  thresholds: [
    { maxHz: 95, category: "Very Deep" },
    { maxHz: 120, category: "Deep" },
    { maxHz: 165, category: "Medium" },
    { maxHz: 210, category: "High" },
    { maxHz: Number.POSITIVE_INFINITY, category: "Very High" },
  ],
};

export const getDepthCategory = (
  averagePitch: number | null,
  config: DepthConfig = DEFAULT_DEPTH_CONFIG,
): DepthMetrics["category"] => {
  if (averagePitch === null) {
    return "Insufficient Data";
  }

  const match = config.thresholds.find((threshold) => averagePitch <= threshold.maxHz);
  return match?.category ?? "Very High";
};

export const mapPitchToDepthScore = (
  averagePitch: number | null,
  config: DepthConfig = DEFAULT_DEPTH_CONFIG,
) => {
  if (averagePitch === null) {
    return null;
  }

  const clampedPitch = Math.min(config.maxScoreHz, Math.max(config.minScoreHz, averagePitch));
  const ratio =
    (config.maxScoreHz - clampedPitch) / (config.maxScoreHz - config.minScoreHz);

  return Math.round(ratio * 100);
};

export const getDepthMetrics = (
  averagePitch: number | null,
  config: DepthConfig = DEFAULT_DEPTH_CONFIG,
): DepthMetrics => ({
  score: mapPitchToDepthScore(averagePitch, config),
  category: getDepthCategory(averagePitch, config),
  helperText:
    "Depth score is an approximation based on detected average pitch and should be read as a simple audio-analysis estimate.",
});
