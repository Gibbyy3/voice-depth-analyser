import type { PermissionState } from "@/types";

type PermissionBannerProps = {
  permissionState: PermissionState;
  errorMessage: string | null;
};

const stateStyles: Record<Exclude<PermissionState, "idle">, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  granted: "border-emerald-200 bg-emerald-50 text-emerald-800",
  denied: "border-rose-200 bg-rose-50 text-rose-800",
  unsupported: "border-slate-200 bg-slate-100 text-slate-700",
};

export function PermissionBanner({ permissionState, errorMessage }: PermissionBannerProps) {
  if (permissionState === "idle") {
    return null;
  }

  const message =
    permissionState === "pending"
      ? "Waiting for microphone permission..."
      : permissionState === "granted"
        ? "Microphone connected. Live analysis is running in your browser."
        : errorMessage;

  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm font-medium ${stateStyles[permissionState]}`}
    >
      {message}
    </div>
  );
}
