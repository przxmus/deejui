import type { Update } from "@tauri-apps/plugin-updater";

import type {
  MixerCalibrationBatchResult,
  MixerCalibrationResult,
} from "@/lib/types";

export type ActiveTab = "mixer" | "settings";

export type CalibrationStep =
  | "await_min"
  | "capture_min"
  | "await_max"
  | "capture_max"
  | "saving"
  | "done";

export type CalibrationMode = "single" | "all";

export interface CalibrationState {
  mode: CalibrationMode;
  channelIndex: number | null;
  channelCount: number;
  step: CalibrationStep;
  startedAt: number;
  confirmEnabledAt: number;
  result: MixerCalibrationResult | null;
  batchResult: MixerCalibrationBatchResult | null;
  error: string | null;
}

export interface AppUpdateState {
  available: Update | null;
  checking: boolean;
  installing: boolean;
  downloadedBytes: number;
  contentLength: number | null;
  error: string | null;
}
