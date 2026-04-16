import { Button } from "@/components/ui/button";
import type { AppUpdateState } from "@/app/types";

interface UpdatePanelProps {
  state: AppUpdateState;
  onInstall: () => void;
}

export function UpdatePanel({ state, onInstall }: UpdatePanelProps) {
  const progress =
    state.contentLength && state.contentLength > 0
      ? Math.min(100, Math.round((state.downloadedBytes / state.contentLength) * 100))
      : null;

  if (!state.available) {
    return null;
  }

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/30 p-3 space-y-3">
      <div className="space-y-1">
        <p className="text-xs font-medium text-emerald-400">Update available</p>
        <p className="text-xs text-zinc-500">Version v{state.available.version}</p>
      </div>
      {state.installing && (
        <div className="space-y-1.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-900">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${progress ?? 8}%` }}
            />
          </div>
          <p className="text-[11px] text-zinc-500">
            {progress === null ? "Installing update..." : `Downloading ${progress}%`}
          </p>
        </div>
      )}
      <Button
        className="w-full bg-indigo-500 text-white hover:bg-indigo-400 shadow-lg shadow-indigo-500/20"
        variant="default"
        disabled={state.installing}
        onClick={onInstall}
      >
        {state.installing ? "Updating..." : "Install update"}
      </Button>
      {state.error && <p className="text-[11px] text-rose-400">{state.error}</p>}
    </div>
  );
}
