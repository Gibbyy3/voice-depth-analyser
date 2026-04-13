import type { HistorySession } from "@/types";
import { categoryTone, formatDuration } from "@/lib/scoring/sessionStats";
import { Panel } from "./Panel";

type HistoryListProps = {
  history: HistorySession[];
  onDelete: (id: string) => void;
};

export function HistoryList({ history, onDelete }: HistoryListProps) {
  return (
    <Panel eyebrow="History" title="Past Sessions">
      {history.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          No saved analyses yet. Completed sessions will appear here and stay in this browser only.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {history.map((entry) => (
            <article
              key={entry.id}
              className="rounded-[24px] border border-slate-200 bg-slate-50/90 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {new Date(entry.createdAt).toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Duration {formatDuration(entry.summary.durationMs)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
                >
                  Delete
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-slate-500">Average</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {entry.summary.averagePitch?.toFixed(1) ?? "--"} Hz
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-slate-500">Median</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {entry.summary.medianPitch?.toFixed(1) ?? "--"} Hz
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-slate-500">Range</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {entry.summary.minPitch?.toFixed(0) ?? "--"} -{" "}
                    {entry.summary.maxPitch?.toFixed(0) ?? "--"} Hz
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-slate-500">Depth</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {entry.depthMetrics.score ?? "--"}/100
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${categoryTone(
                  entry.depthMetrics.category,
                )}`}
              >
                {entry.depthMetrics.category}
              </div>
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}
