import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { lightTheme, darkTheme, radius, spacing, motion, font } from "./theme.js";

const ThemeCtx = createContext(null);
const STORAGE_KEY = "gridpilot.appearance";

function prefersDark() {
  return typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
    : false;
}

/* localStorage can throw (private browsing, blocked storage, quota) and its
 * contents are user-editable, so reads are wrapped and validated against an
 * allowlist — an unexpected stored value falls back to the OS preference. */
function readStoredMode() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function storeMode(mode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* storage unavailable — persistence is a nice-to-have, not required */
  }
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => readStoredMode() ?? (prefersDark() ? "dark" : "light"));

  useEffect(() => {
    document.body.style.background = mode === "dark" ? darkTheme.bg : lightTheme.bg;
    document.body.style.colorScheme = mode;
    storeMode(mode);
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
