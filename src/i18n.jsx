import { createContext, useContext, useEffect, useMemo, useState } from "react";
import ar from "./locales/ar.json";
import en from "./locales/en.json";
import es from "./locales/es.json";
import fa from "./locales/fa.json";
import fr from "./locales/fr.json";
import zh from "./locales/zh.json";

const I18nContext = createContext(null);
const STORAGE_KEY = "commerceiq-locale";

const dictionaries = { en, zh, ar, fa, es, fr };

export const localeMeta = {
  en: { label: "English", nativeLabel: "English", dir: "ltr" },
  zh: { label: "Chinese", nativeLabel: "中文", dir: "ltr" },
  ar: { label: "Arabic", nativeLabel: "العربية", dir: "rtl" },
  fa: { label: "Persian", nativeLabel: "فارسی", dir: "rtl" },
  es: { label: "Spanish", nativeLabel: "Español", dir: "ltr" },
  fr: { label: "French", nativeLabel: "Français", dir: "ltr" }
};

function getStoredLocale() {
  if (typeof window === "undefined") {
    return "en";
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored && stored in localeMeta ? stored : "en";
}

function resolvePath(object, path) {
  const parts = path.split(".");
  let current = object;

  for (let index = 0; index < parts.length; index += 1) {
    if (!current) {
      return undefined;
    }

    const part = parts[index];
    if (part in current) {
      current = current[part];
      continue;
    }

    const remaining = parts.slice(index).join(".");
    if (remaining in current) {
      return current[remaining];
    }

    return undefined;
  }

  return current;
}

function interpolate(template, values) {
  if (typeof template !== "string" || !values) {
    return template;
  }

  return Object.entries(values).reduce((result, [key, value]) => result.replaceAll(`{${key}}`, String(value)), template);
}

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState(getStoredLocale);
  const dir = localeMeta[locale]?.dir ?? "ltr";

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [dir, locale]);

  const value = useMemo(
    () => ({
      locale,
      dir,
      locales: localeMeta,
      setLocale,
      t(key, values) {
        const localized = resolvePath(dictionaries[locale], key);
        const fallback = resolvePath(dictionaries.en, key);
        const resolved = localized ?? fallback ?? key;
        return interpolate(resolved, values);
      }
    }),
    [dir, locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }

  return context;
}
