import type { AudioTarget, ProcessCatalogItem } from "@/lib/types";

function normalizeProcessName(name: string): string {
  return name.trim().toLowerCase();
}

export function isProcessTargetAssigned(
  targets: AudioTarget[],
  processName: string,
): boolean {
  const normalizedName = normalizeProcessName(processName);
  if (!normalizedName) {
    return false;
  }

  return targets.some(
    (target) =>
      target.kind === "process" &&
      normalizeProcessName(target.name) === normalizedName,
  );
}

export function getAvailableProcessesForChannel(
  runningProcesses: ProcessCatalogItem[],
  targets: AudioTarget[],
): ProcessCatalogItem[] {
  return runningProcesses.filter(
    (process) => !isProcessTargetAssigned(targets, process.processName),
  );
}
