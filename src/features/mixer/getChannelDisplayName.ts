import { m } from "@/paraglide/messages.js";
import type { AppSettings } from "@/lib/types";

export function getChannelDisplayName(
  settings: AppSettings | null,
  index: number,
): string {
  if (!settings) {
    return m.channel_fallback_name({ number: index + 1 });
  }

  const customName = settings.channelNames[index]?.trim();
  return customName && customName.length > 0
    ? customName
    : m.channel_fallback_name({ number: index + 1 });
}
