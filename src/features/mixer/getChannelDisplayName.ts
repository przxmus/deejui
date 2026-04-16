import type { AppSettings } from "@/lib/types";

export function getChannelDisplayName(
  settings: AppSettings | null,
  index: number,
): string {
  if (!settings) {
    return `Channel ${index + 1}`;
  }

  const customName = settings.channelNames[index]?.trim();
  return customName && customName.length > 0
    ? customName
    : `Channel ${index + 1}`;
}
