import type { AudioTargetKind } from "@/lib/types";

export const TARGET_ICON_CLASS = "h-4 w-4 shrink-0 text-zinc-400";

export const TARGET_KIND_OPTIONS: { value: AudioTargetKind; label: string }[] = [
  { value: "process", label: "Process (.exe)" },
  { value: "master", label: "Master" },
  { value: "system", label: "System" },
  { value: "current", label: "Current window" },
  { value: "unmapped", label: "Unmapped apps" },
  { value: "input_device", label: "Input device" },
  { value: "output_device", label: "Output device" },
  { value: "monitor", label: "Display brightness" },
  { value: "microphone", label: "Microphone" },
];
