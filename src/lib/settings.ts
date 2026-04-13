import type { AppSettings, AudioTarget } from "@/lib/types";

function normalizeTargetList(value: AudioTarget[] | null | undefined): AudioTarget[] {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

export function normalizeSettingsForSave(settings: AppSettings): AppSettings {
  const sliderTargets = Array.from(
    { length: settings.sliderTargets.length },
    (_, index) => normalizeTargetList(settings.sliderTargets[index]),
  );

  return {
    ...settings,
    sliderTargets,
  };
}
