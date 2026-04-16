import type { AudioTarget, AudioTargetKind, ButtonMapping } from "@/lib/types";

const TARGET_KINDS: AudioTargetKind[] = [
  "master",
  "system",
  "process",
  "current",
  "unmapped",
  "input_device",
  "output_device",
  "monitor",
  "microphone",
];

export function parseTargetsText(raw: string): AudioTarget[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [kind, ...rest] = line.split(":");
      const normalizedKind = TARGET_KINDS.includes(kind as AudioTargetKind)
        ? (kind as AudioTargetKind)
        : "process";
      return {
        kind: normalizedKind,
        name: rest.join(":").trim() || line,
      } satisfies AudioTarget;
    });
}

export function serializeTargetsText(targets: AudioTarget[]): string {
  return targets.map((target) => `${target.kind}:${target.name}`).join("\n");
}

export function upsertButtonMapping(
  source: ButtonMapping[],
  next: ButtonMapping,
): ButtonMapping[] {
  const copy = [...source];
  const index = copy.findIndex((entry) => entry.buttonIndex === next.buttonIndex);
  if (index >= 0) {
    copy[index] = next;
  } else {
    copy.push(next);
  }
  return copy.sort((left, right) => left.buttonIndex - right.buttonIndex);
}
