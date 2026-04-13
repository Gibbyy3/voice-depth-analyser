import { Panel } from "./Panel";

type LivePitchCardProps = {
  isAnalyzing: boolean;
  livePitch: number | null;
  noteName: string | null;
  confidence: number;
  averagePitch: number | null;
  minPitch: number | null;
  maxPitch: number | null;
  voicedSampleCount: number;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
};

const formatHz = (value: number | null) => (value ? `${value.toFixed(1)} Hz` : "--");

export function LivePitchCard({
  isAnalyzing,
  livePitch,
  noteName,
  confidence,
  averagePitch,
  minPitch,
  maxPitch,
  voicedSampleCount,
  onStart,
  onStop,
  onReset,
}: LivePitchCardProps) {
  return (
    <Panel eyebrow="Live Analyzer" title="Microphone Pitch Tracking">
      <div className="space-y-6">
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[24px] bg-slate-950 p-6 text-white">
            <p className="text-sm uppercase tracking-[0.2em] text-white/50">Current pitch</p>
            <div className="mt-4 flex items-end gap-3">
              <span className="text-5xl font-semibold tracking-tight md:text-6xl">
                {livePitch ? livePitch.toFixed(1) : "--"}
              </span>
              <span className="pb-2 text-lg text-white/70">Hz</span>
            </div>
            <div className="mt-4 flex items-center gap-3 text-sm text-white/70">
              <span className="rounded-full border border-white/15 px-3 py-1">
                Note {noteName ?? "--"}
              </span>
              <span className="rounded-full border border-white/15 px-3 py-1">
                Voiced frames {voicedSampleCount}
              </span>
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>Confidence</span>
              <span>{Math.round(confidence * 100)}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-wave to-cyan-400 transition-all duration-200"
                style={{ width: `${Math.max(6, confidence * 100)}%` }}
              />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-white p-4">
                <p className="text-slate-500">Average</p>
                <p className="mt-1 font-semibold text-slate-900">{formatHz(averagePitch)}</p>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <p className="text-slate-500">Lowest</p>
                <p className="mt-1 font-semibold text-slate-900">{formatHz(minPitch)}</p>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <p className="text-slate-500">Highest</p>
                <p className="mt-1 font-semibold text-slate-900">{formatHz(maxPitch)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onStart}
            disabled={isAnalyzing}
            className="rounded-full bg-wave px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Start microphone analysis
          </button>
          <button
            type="button"
            onClick={onStop}
            disabled={!isAnalyzing}
            className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            Stop
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-slate-200 bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            Reset
          </button>
          <p className="flex items-center text-sm text-slate-500">
            Silent and low-confidence sections are filtered to reduce noise.
          </p>
        </div>
      </div>
    </Panel>
  );
}
