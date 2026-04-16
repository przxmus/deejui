import { Gauge } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CalibrationState } from "@/app/types";

interface CalibrationOverlayProps {
  state: CalibrationState;
  channelLabel: string | null;
  remainingSeconds: number;
  confirmLockSeconds: number;
  confirmDisabled: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function CalibrationOverlay({
  state,
  channelLabel,
  remainingSeconds,
  confirmLockSeconds,
  confirmDisabled,
  onConfirm,
  onClose,
}: CalibrationOverlayProps) {
  const isAll = state.mode === "all";
  const capturing = ["capture_min", "capture_max"].includes(state.step);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 shadow-2xl rounded-2xl overflow-hidden flex flex-col">
        <div className="p-8 border-b border-zinc-800/60 bg-gradient-to-br from-zinc-900 to-zinc-950">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Gauge className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Hardware Calibration</h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                {isAll ? "All Channels" : channelLabel || `Channel ${state.channelIndex! + 1}`}
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-zinc-950/50 border border-zinc-800/60 flex items-center justify-between">
            <span className="text-zinc-300 font-medium text-sm">
              {state.step === "await_min"
                ? "Move slider(s) to bottom, then confirm."
                : state.step === "capture_min"
                  ? "Hold slider(s) at bottom..."
                  : state.step === "await_max"
                    ? "Move slider(s) to top, then confirm."
                    : state.step === "capture_max"
                      ? "Hold slider(s) at top..."
                      : state.step === "saving"
                        ? "Finalizing profile..."
                        : "Calibration complete."}
            </span>
            {capturing && <span className="text-xl font-mono text-indigo-400">{remainingSeconds}s</span>}
          </div>
        </div>

        {(state.error || state.step === "done") && (
          <div className="p-6 border-b border-zinc-800/60 bg-zinc-900">
            {state.error && <p className="text-sm text-rose-400">{state.error}</p>}
            {state.step === "done" && (
              <p className="text-sm text-emerald-400">
                Profile saved successfully. Hardware mapping is now active.
              </p>
            )}
          </div>
        )}

        <div className="p-6 bg-zinc-950 flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={state.step === "saving" || capturing}
            className="border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            {state.step === "done" ? "Close" : "Cancel"}
          </Button>
          {["await_min", "await_max"].includes(state.step) && (
            <Button
              onClick={onConfirm}
              disabled={confirmDisabled}
              className="bg-indigo-500 hover:bg-indigo-400 text-white min-w-[140px]"
            >
              {confirmLockSeconds > 0 ? `Wait ${confirmLockSeconds}s` : "Confirm Position"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
