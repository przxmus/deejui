import type { AppSettings, AudioTarget } from "@/lib/types";

function normalizeTargetList(value: AudioTarget[] | null | undefined): AudioTarget[] {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function normalizeStringList(value: Array<string | null | undefined> | null | undefined): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from({ length: value.length }, (_, index) => value[index] ?? "");
}

export function normalizeSettingsForSave(settings: AppSettings): AppSettings {
  const sliderTargets = Array.from(
    { length: settings.sliderTargets.length },
    (_, index) => normalizeTargetList(settings.sliderTargets[index]),
  );

  return {
    ...settings,
    sliderTargets,
    channelNames: normalizeStringList(settings.channelNames),
  };
}
