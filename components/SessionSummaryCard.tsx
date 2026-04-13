import type { DepthMetrics } from "@/lib/scoring/depth";
import {
  categoryTone,
  formatDuration,
  type SessionSummary,
} from "@/lib/scoring/sessionStats";
import { Panel } from "./Panel";
import { PitchTimelineChart } from "./PitchTimelineChart";

type SessionSummaryCardProps = {
  summary: SessionSummary;
  depthMetrics: DepthMetrics;
  isAnalyzing: boolean;
};

const formatHz = (value: number | null) => (value ? `${value.toFixed(1)} Hz` : "--");

export function SessionSummaryCard({
  summary,
  depthMetrics,
  isAnalyzing,
}: SessionSummaryCardProps) {
  return (
    <Panel eyebrow="Session Summary" title="Analysis Snapshot">
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Duration</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {formatDuration(summary.durationMs)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Median pitch</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {formatHz(summary.medianPitch)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Min / Max</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {formatHz(summary.minPitch)} / {formatHz(summary.maxPitch)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Category</p>
            <p
              className={`mt-1 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${categoryTone(
                depthMetrics.category,
              )}`}
            >
              {depthMetrics.category}
            </p>
          </div>
        </div>

        <PitchTimelineChart data={summary.pitchTimeline} />

        {!isAnalyzing && summary.voicedSampleCount === 0 ? (
          <p className="text-sm leading-6 text-slate-500">
            No voiced samples were captured yet. Start the analyzer and speak or sing steadily for a
            few seconds.
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
