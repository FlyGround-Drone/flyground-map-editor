"use client";
import { createContext, useContext, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import { loadMessages, type Catalog } from "../i18n/messages";
import type { Locale } from "../i18n/locale";
export { LanguageMenu, LanguageOptions } from "./language-menu";
export const LanguageExtras: (props: { close(): void }) => null = () => null;

type State = { select: (code: Locale) => void; busy: boolean; error: boolean };
const Preferences = createContext<State | null>(null);
export function usePreferences() { return useContext(Preferences)!; }
export function PreferencesProvider({ children, initial }: {
  children: React.ReactNode; initial: { locale: Locale; messages: Catalog };
}) {
  const [{locale, messages}, change] = useState(initial);
  const [busy, setBusy] = useState(false), [error, fail] = useState(false);
  async function select(code: Locale) {
    if (busy) return;
    setBusy(true);
    fail(false);
    try {
      const messages = await loadMessages(code);
      document.cookie = "fg-locale=" + code + "; Path=/; SameSite=Lax; Max-Age=31536000";
      document.documentElement.lang = code;
      change({locale:code, messages});
    } catch { fail(true); } finally { setBusy(false); }
  }
  return <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
    <Preferences.Provider value={{ select, busy, error }}>
      {children}
    </Preferences.Provider>
  </NextIntlClientProvider>;
}
