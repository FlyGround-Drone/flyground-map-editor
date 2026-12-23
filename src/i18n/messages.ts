import type { Locale } from "./locale";
import type English from "@/i18n/en";

export type Catalog = typeof English;
declare module "next-intl" {
  interface AppConfig {
    Messages: Catalog;
    Locale: Locale;
  }
}
const catalogs = {
  en: () => import("@/i18n/en"),
  fr: () => import("@/i18n/fr"),
  es: () => import("@/i18n/es"),
};
export async function loadMessages(locale: Locale): Promise<Catalog> {
  return (await catalogs[locale]()).default;
}
