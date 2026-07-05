"use client";

import React, { createContext, useContext, useTransition } from "react";
import { type Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/translate";
import { setLocaleAction } from "@/lib/i18n/actions";

interface LanguageContextProps {
  locale: Locale;
  t: (key: string, vars?: Record<string, unknown>) => string;
  setLocale: (locale: Locale) => void;
  isPending: boolean;
}

const LanguageContext = createContext<LanguageContextProps | null>(null);

export function LanguageProvider({
  children,
  locale,
  dictionary,
}: {
  children: React.ReactNode;
  locale: Locale;
  dictionary: Record<string, unknown>;
}) {
  const [isPending, startTransition] = useTransition();

  const setLocale = (newLocale: Locale) => {
    startTransition(async () => {
      await setLocaleAction(newLocale);
    });
  };

  const t = (key: string, vars?: Record<string, unknown>) => {
    return translate(dictionary, key, vars);
  };

  return <LanguageContext.Provider value={{ locale, t, setLocale, isPending }}>{children}</LanguageContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return ctx;
}
