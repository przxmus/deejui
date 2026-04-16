import { m } from "@/paraglide/messages.js";
import type { AudioTarget } from "@/lib/types";

export function audioTargetLabel(target: AudioTarget): string {
  if (
    target.kind === "process" ||
    target.kind === "input_device" ||
    target.kind === "output_device" ||
    target.kind === "monitor"
  ) {
    return target.name;
  }

  switch (target.kind) {
    case "current":
      return m.target_kind_current();
    case "master":
      return m.target_kind_master();
    case "microphone":
      return m.target_kind_microphone();
    case "system":
      return m.target_kind_system();
    case "unmapped":
      return m.target_kind_unmapped();
    default:
      return target.name;
  }
}
