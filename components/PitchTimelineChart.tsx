import type { PitchPoint } from "@/lib/scoring/sessionStats";

type PitchTimelineChartProps = {
  data: PitchPoint[];
};

export function PitchTimelineChart({ data }: PitchTimelineChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-[24px] border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
        No voiced samples yet. Start analyzing and speak steadily into the microphone.
      </div>
    );
  }

  const width = 640;
  const height = 180;
  const padding = 16;
  const minPitch = Math.min(...data.map((point) => point.pitchHz));
  const maxPitch = Math.max(...data.map((point) => point.pitchHz));
  const duration = Math.max(data[data.length - 1]?.timeSeconds ?? 1, 1);

  const path = data
    .map((point, index) => {
      const x = padding + (point.timeSeconds / duration) * (width - padding * 2);
      const normalizedY =
        maxPitch === minPitch ? 0.5 : (point.pitchHz - minPitch) / (maxPitch - minPitch);
      const y = height - padding - normalizedY * (height - padding * 2);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-slate-50 p-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full">
        <defs>
          <linearGradient id="pitch-line" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <rect width={width} height={height} rx="18" fill="#f8fafc" />
        <path d={path} fill="none" stroke="url(#pitch-line)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <div className="mt-3 flex justify-between text-xs uppercase tracking-[0.18em] text-slate-400">
        <span>0s</span>
        <span>{duration.toFixed(1)}s</span>
      </div>
    </div>
  );
}
