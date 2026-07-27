import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { lightTheme, darkTheme, radius, spacing, motion, font } from "./theme.js";

const ThemeCtx = createContext(null);

function prefersDark() {
  return typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
    : false;
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => prefersDark() ? "dark" : "light");

  useEffect(() => {
    document.body.style.background = mode === "dark" ? darkTheme.bg : lightTheme.bg;
    document.body.style.colorScheme = mode;
  }, [mode]);

  const value = useMemo(() => ({
    mode,
    T: mode === "dark" ? darkTheme : lightTheme,
    radius, spacing, motion, font,
    toggle: () => setMode((m) => (m === "dark" ? "light" : "dark")),
    setMode,
  }), [mode]);

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
