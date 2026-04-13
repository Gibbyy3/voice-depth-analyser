import type { DepthMetrics } from "@/lib/scoring/depth";
import type { SessionSummary } from "@/lib/scoring/sessionStats";

export type PermissionState = "idle" | "pending" | "granted" | "denied" | "unsupported";

export type HistorySession = {
  id: string;
  createdAt: string;
  summary: SessionSummary;
  depthMetrics: DepthMetrics;
};
