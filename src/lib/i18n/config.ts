export type Locale = "en" | "de" | "fr" | "zh";

export const locales: Locale[] = ["en", "de", "fr", "zh"];

export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
  zh: "中文",
};
