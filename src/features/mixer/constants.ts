import { m } from "@/paraglide/messages.js";
import type { AudioTargetKind } from "@/lib/types";

export const TARGET_ICON_CLASS = "h-4 w-4 shrink-0 text-zinc-400";

export function getTargetKindOptions(): { value: AudioTargetKind; label: string }[] {
  return [
    { value: "process", label: m.target_kind_process() },
    { value: "master", label: m.target_kind_master() },
    { value: "system", label: m.target_kind_system() },
    { value: "current", label: m.target_kind_current() },
    { value: "unmapped", label: m.target_kind_unmapped() },
    { value: "input_device", label: m.target_kind_input_device() },
    { value: "output_device", label: m.target_kind_output_device() },
    { value: "monitor", label: m.target_kind_monitor() },
    { value: "microphone", label: m.target_kind_microphone() },
  ];
}
