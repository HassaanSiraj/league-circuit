import { cookies } from "next/headers";
import { en } from "./locales/en";
import { de } from "./locales/de";
import { fr } from "./locales/fr";
import { zh } from "./locales/zh";
import { translate } from "./translate";
import { type Locale, locales, defaultLocale } from "./config";

export * from "./config";

const dictionaries: Record<Locale, Record<string, unknown>> = {
  en: en as unknown as Record<string, unknown>,
  de: de as unknown as Record<string, unknown>,
  fr: fr as unknown as Record<string, unknown>,
  zh: zh as unknown as Record<string, unknown>,
};

export function getDictionary(locale: Locale): Record<string, unknown> {
  return dictionaries[locale] || dictionaries[defaultLocale];
}

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get("NEXT_LOCALE")?.value as Locale;
    if (val && locales.includes(val)) {
      return val;
    }
  } catch {
    // cookies() might throw during static export generation or outside request context
  }
  return defaultLocale;
}

export async function getServerTranslation() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  return {
    locale,
    t: (key: string, vars?: Record<string, unknown>) => translate(dict, key, vars),
  };
}
