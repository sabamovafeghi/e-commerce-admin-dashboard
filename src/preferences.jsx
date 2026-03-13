import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useI18n } from "./i18n";
import { mockApi } from "./mockApi";

const PreferencesContext = createContext(null);
const STORAGE_KEY = "commerceiq-currency";
const conversionRates = {
  USD: 1,
  EUR: 0.92,
  CNY: 7.18,
  AED: 3.67,
  SAR: 3.75,
  IRR: 90000,
};

function getStoredCurrency() {
  if (typeof window === "undefined") {
    return "USD";
  }

  return window.localStorage.getItem(STORAGE_KEY) || "USD";
}

function parseCurrencyValue(value) {
  if (typeof value === "number") {
    return value;
  }

  return Number(String(value ?? "0").replace(/[^0-9.-]+/g, "")) || 0;
}

function convertUsdAmount(amount, currency) {
  return parseCurrencyValue(amount) * (conversionRates[currency] ?? 1);
}

export const supportedCurrencies = [
  { value: "USD", label: "US Dollar (USD)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "CNY", label: "Yuan (CNY)" },
  { value: "AED", label: "Dirham (AED)" },
  { value: "SAR", label: "Riyal (SAR)" },
  { value: "IRR", label: "Toman (IRR)" },
];

export function PreferencesProvider({ children }) {
  const { locale } = useI18n();
  const [currency, setCurrencyState] = useState(getStoredCurrency);

  useEffect(() => {
    let active = true;

    async function loadCurrency() {
      const settings = await mockApi.list("settings");
      const currencySetting = settings.find((item) => item.key === "Default Currency");
      if (active && currencySetting?.value) {
        setCurrencyState(currencySetting.value);
      }
    }

    loadCurrency();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, currency);
  }, [currency]);

  const value = useMemo(
    () => ({
      currency,
      supportedCurrencies,
      async setCurrency(nextCurrency) {
        setCurrencyState(nextCurrency);
        const settings = await mockApi.list("settings");
        const currencySetting = settings.find((item) => item.key === "Default Currency");
        if (currencySetting) {
          await mockApi.update("settings", currencySetting.id, { ...currencySetting, value: nextCurrency });
        } else {
          await mockApi.create("settings", {
            key: "Default Currency",
            value: nextCurrency,
            group: "Payments",
            notes: "Shown across storefront and reports",
          });
        }
      },
      parseCurrencyValue,
      convertCurrencyAmount(amount) {
        return convertUsdAmount(amount, currency);
      },
      formatCurrency(amount, options = {}) {
        const numericAmount = convertUsdAmount(amount, currency);
        try {
          return new Intl.NumberFormat(locale, {
            style: "currency",
            currency,
            currencyDisplay: currency === "IRR" ? "code" : "symbol",
            maximumFractionDigits: currency === "IRR" ? 0 : 2,
            ...options,
          }).format(numericAmount);
        } catch {
          return `${currency} ${numericAmount.toLocaleString(locale)}`;
        }
      },
    }),
    [currency, locale],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }

  return context;
}
