import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);
const MODE_STORAGE_KEY = "dashboard-theme";
const PALETTE_STORAGE_KEY = "dashboard-palette";

export const colorPalettes = {
  violet: {
    label: "Violet",
    accent: "#8b5cf6",
    accentSoftDark: "rgba(139, 92, 246, 0.14)",
    accentSoftLight: "rgba(124, 58, 237, 0.1)",
    gradientA: "rgba(139, 92, 246, 0.24)",
    gradientB: "rgba(34, 211, 238, 0.18)",
    shadow: "rgba(139, 92, 246, 0.3)",
    chartColors: ["#8b5cf6", "#22d3ee", "#34d399", "#f59e0b", "#f97316"],
  },
  emerald: {
    label: "Emerald",
    accent: "#10b981",
    accentSoftDark: "rgba(16, 185, 129, 0.14)",
    accentSoftLight: "rgba(5, 150, 105, 0.1)",
    gradientA: "rgba(16, 185, 129, 0.24)",
    gradientB: "rgba(14, 165, 233, 0.18)",
    shadow: "rgba(16, 185, 129, 0.28)",
    chartColors: ["#10b981", "#38bdf8", "#a78bfa", "#f59e0b", "#f43f5e"],
  },
  amber: {
    label: "Amber",
    accent: "#f59e0b",
    accentSoftDark: "rgba(245, 158, 11, 0.16)",
    accentSoftLight: "rgba(217, 119, 6, 0.1)",
    gradientA: "rgba(245, 158, 11, 0.24)",
    gradientB: "rgba(239, 68, 68, 0.16)",
    shadow: "rgba(245, 158, 11, 0.28)",
    chartColors: ["#f59e0b", "#38bdf8", "#10b981", "#a78bfa", "#f43f5e"],
  },
  rose: {
    label: "Rose",
    accent: "#f43f5e",
    accentSoftDark: "rgba(244, 63, 94, 0.14)",
    accentSoftLight: "rgba(225, 29, 72, 0.1)",
    gradientA: "rgba(244, 63, 94, 0.24)",
    gradientB: "rgba(236, 72, 153, 0.18)",
    shadow: "rgba(244, 63, 94, 0.28)",
    chartColors: ["#f43f5e", "#22d3ee", "#f59e0b", "#a78bfa", "#34d399"],
  },
  ocean: {
    label: "Ocean",
    accent: "#0ea5e9",
    accentSoftDark: "rgba(14, 165, 233, 0.14)",
    accentSoftLight: "rgba(2, 132, 199, 0.1)",
    gradientA: "rgba(14, 165, 233, 0.24)",
    gradientB: "rgba(45, 212, 191, 0.18)",
    shadow: "rgba(14, 165, 233, 0.28)",
    chartColors: ["#0ea5e9", "#2dd4bf", "#8b5cf6", "#f59e0b", "#f43f5e"],
  },
};

function getStoredTheme() {
  if (typeof window === "undefined") {
    return "system";
  }

  const storedTheme = window.localStorage.getItem(MODE_STORAGE_KEY);
  if (storedTheme === "light" || storedTheme === "dark" || storedTheme === "system") {
    return storedTheme;
  }

  return "system";
}

function getStoredPalette() {
  if (typeof window === "undefined") {
    return "violet";
  }

  const storedPalette = window.localStorage.getItem(PALETTE_STORAGE_KEY);
  if (storedPalette && storedPalette in colorPalettes) {
    return storedPalette;
  }

  return "violet";
}

function getSystemTheme() {
  if (typeof window === "undefined") {
    return "dark";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getStoredTheme);
  const [palette, setPalette] = useState(getStoredPalette);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const resolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.palette = palette;

    const paletteValues = colorPalettes[palette] ?? colorPalettes.violet;
    root.style.setProperty("--accent", paletteValues.accent);
    root.style.setProperty("--accent-soft", resolvedTheme === "dark" ? paletteValues.accentSoftDark : paletteValues.accentSoftLight);
    root.style.setProperty("--gradient-a", paletteValues.gradientA);
    root.style.setProperty("--gradient-b", paletteValues.gradientB);
    root.style.setProperty("--accent-shadow", paletteValues.shadow);
  }, [palette, resolvedTheme]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (theme === "system") {
      window.localStorage.removeItem(MODE_STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(MODE_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem(PALETTE_STORAGE_KEY, palette);
  }, [palette]);

  const value = useMemo(
    () => ({
      theme: resolvedTheme,
      themeSetting: theme,
      colorPalette: palette,
      paletteOptions: colorPalettes,
      setTheme,
      setColorPalette: setPalette,
      toggleTheme: () => setTheme((current) => ((current === "system" ? systemTheme : current) === "dark" ? "light" : "dark")),
    }),
    [palette, resolvedTheme, systemTheme, theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
}
