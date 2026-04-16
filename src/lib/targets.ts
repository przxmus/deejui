import type { AudioTarget } from "@/lib/types";

const TARGET_LABELS: Partial<Record<AudioTarget["kind"], string>> = {
  current: "Current window",
  master: "Master",
  microphone: "Microphone",
  monitor: "Display",
  system: "System",
  unmapped: "Unmapped apps",
};

export function audioTargetLabel(target: AudioTarget): string {
  if (
    target.kind === "process" ||
    target.kind === "input_device" ||
    target.kind === "output_device" ||
    target.kind === "monitor"
  ) {
    return target.name;
  }

  return TARGET_LABELS[target.kind] ?? target.name;
}
