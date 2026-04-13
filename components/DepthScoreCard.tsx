import type { DepthMetrics } from "@/lib/scoring/depth";
import { Panel } from "./Panel";

type DepthScoreCardProps = {
  averagePitch: number | null;
  depthMetrics: DepthMetrics;
  isAnalyzing: boolean;
};

export function DepthScoreCard({
  averagePitch,
  depthMetrics,
  isAnalyzing,
}: DepthScoreCardProps) {
  const score = depthMetrics.score ?? 0;

  return (
    <Panel eyebrow="Depth Score" title="Estimated Voice Depth">
      <div className="space-y-5">
        <div className="rounded-[24px] bg-gradient-to-br from-wave to-cyan-500 p-6 text-white">
          <p className="text-sm uppercase tracking-[0.22em] text-white/70">Category</p>
          <div className="mt-3 flex items-end justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold">{depthMetrics.category}</p>
              <p className="mt-2 text-sm text-white/80">
                Avg Pitch: {averagePitch ? `${averagePitch.toFixed(1)} Hz` : "--"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-semibold">{depthMetrics.score ?? "--"}</p>
              <p className="text-sm text-white/80">/ 100</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-slate-900 via-wave to-cyan-400 transition-all"
              style={{ width: `${score}%` }}
            />
          </div>
          <div className="flex justify-between text-xs uppercase tracking-[0.18em] text-slate-400">
            <span>Higher pitch</span>
            <span>Deeper pitch</span>
          </div>
        </div>

        <p className="text-sm leading-6 text-slate-500">{depthMetrics.helperText}</p>
        {isAnalyzing ? (
          <p className="text-sm font-medium text-wave">Listening live and updating the estimate.</p>
        ) : null}
      </div>
    </Panel>
  );
}
