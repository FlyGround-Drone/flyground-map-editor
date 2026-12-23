"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Globe2 } from "lucide-react";
import { languageNames, locales } from "../i18n/locale";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { usePreferences, LanguageExtras } from "@/components/preferences";

export function LanguageOptions() {
  const tr = useTranslations();
  const { select, busy, error } = usePreferences();
  const locale = useLocale();
  return (
    <div className="language-options">
      {locales.map((code) => (
        <button
          type="button"
          key={code}
          lang={code}
          aria-pressed={code === locale}
          disabled={busy}
          onClick={() => select(code)}
        >
          {languageNames[code]}
          {code === locale && <Check size={16} aria-hidden />}
        </button>
      ))}
      {error && <p role="alert">{tr("couldNotSaveYourLanguageTryAgain")}</p>}
    </div>
  );
}
export function LanguageMenu({ inline = false }: { inline?: boolean }) {
  const tr = useTranslations();
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={inline ? "language-inline" : "language-toggle"}
          aria-label={tr("changeLanguage")}
          aria-haspopup="dialog"
        >
          <Globe2 size={17} aria-hidden />
          {locale.toUpperCase()}
        </button>
      </DialogTrigger>
      <DialogContent className="language-menu">
        <DialogTitle>{tr("language")}</DialogTitle>
        <DialogDescription>{tr("chooseTheLanguageForFlyground")}</DialogDescription>
        <LanguageOptions />
        <LanguageExtras close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
