import { m } from "@/paraglide/messages.js";
import {
  getLocale,
  isLocale,
  locales,
  setLocale,
  type Locale,
} from "@/paraglide/runtime.js";

export type SupportedLocale = Locale;

export const supportedLocales = locales;

export function toSupportedLocale(value: unknown): SupportedLocale | null {
  return isLocale(value) ? value : null;
}

export function getCurrentLocale(): SupportedLocale {
  return getLocale();
}

export function getLanguageLabel(locale: SupportedLocale): string {
  switch (locale) {
    case "pl":
      return m.settings_language_polish();
    case "en":
      return m.settings_language_english();
  }
}

export function getLanguageOptions(): Array<{
  value: SupportedLocale;
  label: string;
}> {
  return supportedLocales.map((locale) => ({
    value: locale,
    label: getLanguageLabel(locale),
  }));
}

export function syncDocumentLanguage(locale: SupportedLocale = getCurrentLocale()) {
  document.documentElement.lang = locale;
}

export async function changeLocale(locale: SupportedLocale): Promise<void> {
  if (locale === getCurrentLocale()) {
    return;
  }

  await setLocale(locale);
}
