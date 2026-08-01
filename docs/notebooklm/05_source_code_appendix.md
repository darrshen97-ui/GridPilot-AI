# Source Code Appendix

Complete source of GridPilot AI, generated directly from the repository. Use this to answer any code-level question accurately.

Total: ~1,607 lines across `src/`. Runtime dependencies: react, react-dom, lucide-react.

---

## `package.json`

```json
{
  "name": "gridpilot-ai",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "description": "GridPilot AI - a source-cited utility knowledge assistant prototype (retrieval-augmented search UI over an in-memory document set).",
  "scripts": {
    "start": "vite --open",
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint ."
  },
  "dependencies": {
    "lucide-react": "^0.475.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "eslint": "^9.17.0",
    "eslint-plugin-react": "^7.37.3",
    "eslint-plugin-react-hooks": "^5.1.0",
    "vite": "^6.0.7"
  }
}
```

## `vite.config.js`

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
});
```

## `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22><rect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%230C5C8A%22/><path d=%22M18 5 8 18h6l-2 9 12-15h-7z%22 fill=%22%23fff%22/></svg>" />
    <title>GridPilot AI</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

## `firebase.json`

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "/assets/**",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "/index.html",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache"
          }
        ]
      }
    ]
  }
}
```

## `.firebaserc`

```json
{
  "projects": {
    "default": "gridpilot-ai-fb150"
  }
}
```

## `.gitignore`

```text
# Dependencies
node_modules/

# Build output
dist/

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment / credentials — never commit these
.env
.env.*
!.env.example
*-service-account*.json
gcp-key*.json

# Editor / OS
.vscode/
.idea/
.DS_Store
Thumbs.db
```

## `.github/workflows/deploy.yml`

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches: [main]
  pull_request:

# Least privilege: read the code, and comment preview URLs on PRs.
permissions:
  contents: read
  pull-requests: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Deploy to Firebase Hosting
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          projectId: gridpilot-ai-fb150
          # Pushes to main go live; pull requests get a temporary preview URL.
          channelId: ${{ github.event_name == 'push' && 'live' || '' }}
```

---

## `src/main.jsx`

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { ThemeProvider } from "./ThemeContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
```

## `src/App.jsx`

```jsx
import { useState, useMemo, useRef, useEffect } from "react";
import { Menu } from "lucide-react";

import { useTheme } from "./ThemeContext.jsx";
import { ROLES } from "./roles.js";
import { SEED_DOCS, visibleDocs } from "./data/seedDocs.js";
import { retrieve, synthesize } from "./lib/retrieval.js";
import { cleanText, clampLength, LIMITS } from "./lib/validate.js";
import { useIsNarrow, useIsCompact } from "./hooks/useMediaQuery.js";

import Styles from "./components/Styles.jsx";
import Sidebar from "./components/Sidebar.jsx";
import DesktopSearch from "./components/DesktopSearch.jsx";
import FieldSearch from "./components/FieldSearch.jsx";
import UploadView from "./components/UploadView.jsx";
import AdminView from "./components/AdminView.jsx";
import Library from "./components/Library.jsx";

const TAB_TITLE = { search: "Search", library: "Library", upload: "Add source", admin: "Admin" };

/* ------------------------------------------------------------------ *
 * GridPilot AI  -  client-side RAG prototype (simulated backend)
 * All retrieval runs in-memory over a seeded mock document set;
 * no external LLM / vector DB calls.
 * ------------------------------------------------------------------ */

export default function App() {
  const { T, radius } = useTheme();
  const isNarrow = useIsNarrow();
  const isCompact = useIsCompact();
  const [navOpen, setNavOpen] = useState(false);
  const [role, setRole] = useState("protection");
  const [tab, setTab] = useState("search");
  const [docs, setDocs] = useState(SEED_DOCS);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openDoc, setOpenDoc] = useState(null);
  const [log, setLog] = useState([]);
  const [feedback, setFeedback] = useState({});
  const pending = useRef(null);

  useEffect(() => () => clearTimeout(pending.current), []);

  const visible = useMemo(() => visibleDocs(docs, role), [docs, role]);

  const runQuery = (override) => {
    const q = clampLength(cleanText(typeof override === "string" ? override : query), LIMITS.query);
    if (!q) return;
    const match = retrieve(q, visible);
    if (match.empty) return;
    const searchMs = Math.round(900 + visible.length * 55 + Math.random() * 500);
    let declined = false, reason = "ok", confidence = match.confidence || 0;
    if (match.none || confidence < 25) { declined = true; reason = "unanswered"; confidence = 0; }
    else if (confidence < 60) reason = "lowconf";
    const res = {
      id: "r-" + Date.now(), query: q, role, searchMs, confidence, declined, reason,
      match: declined ? null : match, answer: declined ? null : synthesize(match),
    };
    setResult(null);
    setOpenDoc(null);
    setLoading(true);
    clearTimeout(pending.current);
    pending.current = setTimeout(() => {
      setLoading(false);
      setResult(res);
      setLog((L) => [...L, { query: q, role, confidence, reason, ts: Date.now() }]);
    }, Math.min(searchMs, 900));
  };

  const changeRole = (r) => {
    setRole(r); setResult(null); setOpenDoc(null); setQuery(""); setLoading(false);
    clearTimeout(pending.current);
  };

  const feedbackStats = useMemo(() => {
    const vals = Object.values(feedback);
    return { up: vals.filter((v) => v === "up").length, down: vals.filter((v) => v === "down").length };
  }, [feedback]);

  const flaggedCount = log.filter((e) => e.reason !== "ok").length;

  return (
    <div className="gp-root" style={{
      fontFamily: T.sans, background: T.bg, height: "100vh", color: T.ink,
      display: "flex", overflow: "hidden", transition: "background 220ms ease, color 220ms ease",
    }}>
      <Styles />

      <Sidebar role={role} setRole={changeRole} tab={tab} setTab={setTab}
        flaggedCount={flaggedCount} visibleCount={visible.length}
        variant={isNarrow ? "drawer" : "static"}
        open={isNarrow ? navOpen : true}
        onClose={() => setNavOpen(false)} />

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{
          padding: isCompact ? "12px 16px 0" : "18px 28px 0", flexShrink: 0,
          display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            {isNarrow && (
              <button className="gp-btn gp-focus" onClick={() => setNavOpen(true)} aria-label="Open navigation"
                style={{
                  width: 36, height: 36, borderRadius: radius.md, background: T.panel,
                  border: `1px solid ${T.line}`, display: "flex", alignItems: "center",
                  justifyContent: "center", color: T.ink, flexShrink: 0,
                }}>
                <Menu size={18} aria-hidden="true" />
              </button>
            )}
            <h1 style={{
              margin: 0, fontSize: isCompact ? 19 : 24, fontWeight: 700, letterSpacing: -0.4,
              color: T.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>
              {TAB_TITLE[tab]}
            </h1>
          </div>
          <span style={{ fontSize: 12.5, color: T.faint, fontWeight: 500, flexShrink: 0 }}>
            {isCompact
              ? <strong style={{ color: ROLES[role].color, fontWeight: 700 }}>{ROLES[role].short}</strong>
              : <>Viewing as <strong style={{ color: ROLES[role].color, fontWeight: 700 }}>{ROLES[role].label}</strong></>}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, padding: isCompact ? "12px 16px 16px" : "16px 28px 28px" }}>
          {tab === "search" && role === "field" && (
            <FieldSearch role={role} query={query} setQuery={setQuery} onRun={runQuery}
              result={result} loading={loading} feedback={result ? feedback[result.id] : null}
              onVote={(v) => result && setFeedback((f) => ({ ...f, [result.id]: v }))} />
          )}
          {tab === "search" && role !== "field" && (
            <DesktopSearch role={role} query={query} setQuery={setQuery} onRun={runQuery}
              result={result} loading={loading} feedback={result ? feedback[result.id] : null}
              onVote={(v) => result && setFeedback((f) => ({ ...f, [result.id]: v }))}
              openDoc={openDoc} setOpenDoc={setOpenDoc} docs={docs} />
          )}
          {tab === "library" && (
            <Library role={role} docs={docs} onAddSource={() => setTab("upload")} />
          )}
          {tab === "upload" && (
            <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
              <UploadView role={role} onAdd={(d) => { setDocs((D) => [...D, d]); }} />
            </div>
          )}
          {tab === "admin" && (
            <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
              <AdminView log={log} feedbackStats={feedbackStats} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

## `src/ThemeContext.jsx`

```jsx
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
```

## `src/theme.js`

```jsx
/* Apple-inspired design tokens: light + dark palettes sharing one shape,
 * plus shared scales for radius, elevation, spacing, and motion. */

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const spacing = (n) => n * 4;

export const motion = {
  fast: "160ms cubic-bezier(.4,0,.2,1)",
  base: "220ms cubic-bezier(.4,0,.2,1)",
  slow: "360ms cubic-bezier(.2,.8,.2,1)",
};

export const font = {
  mono: '"SF Mono", ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace',
  sans: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Helvetica, Arial, sans-serif',
};

const shared = {
  brand: "#0071E3",
  brandBright: "#0A84FF",
  brandInk: "#FFFFFF",
  amber: "#FF9500",
  green: "#30B750",
  red: "#FF3B30",
  purple: "#AF52DE",
  mono: font.mono,
  sans: font.sans,
};

export const lightTheme = {
  ...shared,
  mode: "light",
  bg: "#F5F5F7",
  sidebar: "rgba(246,246,248,0.72)",
  panel: "#FFFFFF",
  panelAlt: "#F8F8FA",
  panelSunken: "#F0F0F3",
  line: "rgba(60,60,67,0.13)",
  lineSoft: "rgba(60,60,67,0.07)",
  ink: "#1D1D1F",
  ink2: "#3A3A3C",
  sub: "#6E6E73",
  faint: "#98989D",
  amberBg: "#FFF3E0",
  greenBg: "#E7F8EB",
  redBg: "#FFEDEC",
  shadowSm: "0 1px 2px rgba(0,0,0,.05)",
  shadowMd: "0 6px 20px rgba(0,0,0,.08)",
  shadowLg: "0 20px 48px rgba(0,0,0,.14)",
  focusRing: "0 0 0 4px rgba(10,132,255,.22)",
  scrim: "rgba(0,0,0,.28)",
};

export const darkTheme = {
  ...shared,
  mode: "dark",
  brand: "#0A84FF",
  bg: "#000000",
  sidebar: "rgba(28,28,30,0.72)",
  panel: "#1C1C1E",
  panelAlt: "#242426",
  panelSunken: "#141416",
  line: "rgba(255,255,255,0.12)",
  lineSoft: "rgba(255,255,255,0.06)",
  ink: "#F5F5F7",
  ink2: "#E5E5E7",
  sub: "#98989D",
  faint: "#6E6E73",
  amberBg: "rgba(255,149,0,0.16)",
  greenBg: "rgba(48,183,80,0.16)",
  redBg: "rgba(255,59,48,0.16)",
  shadowSm: "0 1px 2px rgba(0,0,0,.4)",
  shadowMd: "0 6px 24px rgba(0,0,0,.5)",
  shadowLg: "0 24px 56px rgba(0,0,0,.6)",
  focusRing: "0 0 0 4px rgba(10,132,255,.35)",
  scrim: "rgba(0,0,0,.5)",
};
```

## `src/roles.js`

```jsx
import { Zap, ShieldCheck, HardHat } from "lucide-react";

export const ROLES = {
  protection: { label: "Protection Engineer", short: "Protection", color: "#0071E3", Icon: Zap },
  compliance: { label: "Compliance Analyst", short: "Compliance", color: "#AF52DE", Icon: ShieldCheck },
  field: { label: "Field Crew", short: "Field Crew", color: "#FF9500", Icon: HardHat },
};
```

## `src/lib/retrieval.js`

```jsx
/* ------------------------------------------------------------------ *
 * Client-side retrieval simulation. All matching runs in-memory over a
 * seeded mock document set; no external LLM / vector DB calls.
 * ------------------------------------------------------------------ */


const STOP = new Set(("the a an of for to in on at is are what which how when "
  + "do does i my our your with and or vs by from this that these those be as "
  + "it its into per about can could would should tell me show give find need "
  + "please whats what's if any all use used using").split(" "));

export function tokenize(s) {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9\- ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && w.length > 1 && !STOP.has(w));
}

// score one passage against query tokens; rewards distinctive term hits
export function scorePassage(qTokens, passage, docTitle) {
  const text = ((docTitle || "") + " " + passage.title + " " + passage.text).toLowerCase();
  const words = new Set(text.replace(/[^a-z0-9\- ]/g, " ").split(/\s+/).filter(Boolean));
  let hits = 0, strong = 0;
  const matched = [];
  qTokens.forEach((tok) => {
    if (words.has(tok)) { hits += 1; matched.push(tok); if (tok.length >= 5 || /[0-9\-]/.test(tok)) strong += 1; }
    else if (text.includes(tok)) { hits += 0.6; matched.push(tok); }
  });
  const raw = hits + strong * 0.75;
  return { raw, matched };
}

// returns best match across visible docs + a normalized confidence 0..100
export function retrieve(query, docs) {
  const q = tokenize(query);
  if (q.length === 0) return { empty: true };
  let best = null;
  docs.forEach((doc) => {
    doc.passages.forEach((p, pi) => {
      const { raw, matched } = scorePassage(q, p, doc.title);
      if (!best || raw > best.raw) best = { doc, passage: p, passageIndex: pi, raw, matched };
    });
  });
  if (!best || best.raw === 0) return { empty: false, none: true, tokens: q };
  // normalize: perfect = every query token is a strong distinctive hit
  const ceiling = q.length * 1.75;
  let confidence = Math.round(Math.min(1, best.raw / ceiling) * 100);
  // shape so a couple of solid technical hits already read as usable
  confidence = Math.min(97, Math.round(confidence * 0.55 + Math.min(best.raw, 6) / 6 * 45));
  return { ...best, confidence, tokens: q };
}

// ground the synthesized answer in the retrieved passage (no invention)
export function synthesize(match) {
  const first = match.passage.text.split(/(?<=\.)\s+/).slice(0, 2).join(" ");
  return `According to ${match.doc.sourceId} (${match.doc.title}), ${first}`;
}

// pass the active theme (light or dark) so bands render with the right tokens
export function band(conf, T) {
  if (conf >= 60) return { color: T.green, bg: T.greenBg, label: "High confidence" };
  if (conf >= 25) return { color: T.amber, bg: T.amberBg, label: "Low confidence" };
  return { color: T.red, bg: T.redBg, label: "No usable match" };
}
```

## `src/lib/validate.js`

```jsx
/* Input validation rules shared by the search bar and upload form.
 *
 * All rendering goes through React's JSX text interpolation, which
 * HTML-escapes by default, so these limits are about data hygiene and
 * abuse resistance (oversized payloads, control characters, whitespace
 * spoofing) rather than being the only line of XSS defense.
 */

export const LIMITS = {
  query: 300,
  title: 120,
  sourceId: 40,
  ref: 60,
  passage: 5000,
};

// strip control characters (keep \n and \t in multi-line text), collapse
// leading/trailing whitespace
export function cleanText(value, { multiline = false } = {}) {
  // eslint-disable-next-line no-control-regex
  const pattern = multiline
    ? /[\u0000-\u0008\u000B-\u001F\u007F]/g // keep \n and \t
    : /[\u0000-\u001F\u007F]/g;
  return (value || "").replace(pattern, "").trim();
}

export function clampLength(value, max) {
  return value.length > max ? value.slice(0, max) : value;
}

// Source IDs are displayed in monospace chips and used as identifiers in
// the UI; restrict to a conservative printable set.
export function isValidSourceId(value) {
  return /^[A-Za-z0-9][A-Za-z0-9 ._\/-]{0,39}$/.test(value);
}

export function validateUpload({ title, sourceId, ref, text, roles }) {
  const errors = {};
  const cTitle = clampLength(cleanText(title), LIMITS.title);
  const cSourceId = clampLength(cleanText(sourceId), LIMITS.sourceId);
  const cRef = clampLength(cleanText(ref), LIMITS.ref);
  const cText = clampLength(cleanText(text, { multiline: true }), LIMITS.passage);

  if (!cTitle) errors.title = "Title is required.";
  if (!cSourceId) errors.sourceId = "Source ID is required.";
  else if (!isValidSourceId(cSourceId)) errors.sourceId = "Use letters, numbers, spaces, dots, dashes, or slashes only.";
  if (!cText) errors.text = "Passage text is required.";
  else if (cText.length < 20) errors.text = "Passage text is too short to be a citable source (min 20 characters).";
  if (!roles || roles.length === 0) errors.roles = "Select at least one role.";

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    cleaned: { title: cTitle, sourceId: cSourceId, ref: cRef, text: cText },
  };
}
```

## `src/hooks/useMediaQuery.js`

```jsx
import { useEffect, useState } from "react";

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/* Shared breakpoints: compact = phone (stacked layouts, drawer sidebar),
 * narrow = small tablet (drawer sidebar, two-pane still allowed). */
export const useIsCompact = () => useMediaQuery("(max-width: 700px)");
export const useIsNarrow = () => useMediaQuery("(max-width: 980px)");
```

## `src/data/seedDocs.js`

```jsx
/* Seeded documents for the GridPilot AI demo workspace.
 *
 * Entity profile this library is built for: a mid-size utility registered
 * with NERC as both a Transmission Operator (TOP) and a Balancing
 * Authority (BA) — so the compliance-facing library includes standards
 * applicable to both functions (PRC-005, CIP-007, CIP-011, TOP-001,
 * BAL-001), not just protection-engineering material.
 *
 * NERC/PRC/CIP/TOP/BAL passages below are original paraphrases grounded in
 * the real, publicly-published NERC Reliability Standards (nerc.com) —
 * real requirement numbers, real maintenance intervals, real program
 * obligations — not verbatim reproductions of NERC's copyrighted standard
 * text. Vendor/operational documents (relay setting sheet, switching
 * procedures, checklists) are realistic fictional examples in the style
 * of real utility engineering documents, not sourced from any actual
 * vendor manual.
 *
 * roles = which role views may see the doc. CIP/BAL docs are
 * compliance-only; TOP-001 is relevant to both compliance and protection
 * since it governs real-time operating authority.
 */

export const SEED_DOCS = [
  {
    id: "prc005", sourceId: "PRC-005-6", title: "Protection System Maintenance Program",
    category: "NERC Standard", roles: ["protection", "compliance"],
    entityScope: "Transmission Owner / Generator Owner / Distribution Provider",
    effectiveDate: "Effective Jan 1, 2019 (last revised)",
    summary: "Establishes maintenance program requirements and maximum intervals for Protection Systems, Automatic Reclosing, and Sudden Pressure Relaying.",
    passages: [
      { ref: "R1, p.4", title: "Requirement R1 — establish a maintenance program",
        text: "Each Transmission Owner, Generator Owner, Distribution Provider, and UFLS-only Distribution Provider shall establish a documented Protection System Maintenance Program (PSMP) covering every Protection System, Automatic Reclosing, and Sudden Pressure Relaying component identified in the standard's applicability section. For each component type, the program must specify whether it is maintained on a time-based, performance-based, or combined basis, and must include all batteries associated with the station dc supply." },
      { ref: "Table 1-1, p.10", title: "Microprocessor relay intervals",
        text: "For time-based maintenance, an unmonitored microprocessor protective relay has a maximum maintenance interval of 6 calendar years. A microprocessor relay that meets the monitoring attributes defined in Table 1-1 (self-diagnostics, alarm reporting for power supply, settings, and Protection System communication) qualifies for an extended maximum interval of 12 calendar years." },
      { ref: "Table 1-1, p.10", title: "Electromechanical and solid-state relay intervals",
        text: "Electromechanical and unmonitored solid-state protective relays are limited to a maximum maintenance interval of 6 calendar years, the same ceiling as unmonitored microprocessor relays. There is no extended interval available for these component types under Table 1-1 because they lack the continuous self-monitoring microprocessor relays can provide." },
      { ref: "Table 1-4, p.13", title: "Station dc supply (batteries) intervals",
        text: "Station dc supply components — the batteries and chargers that power protective relays and trip coils — are maintained on intervals set by Table 1-4, keyed to battery type (vented lead-acid, valve-regulated lead-acid, nickel-cadmium, or unconditionally maintenance-free) and monitoring level. Entities must inspect and capacity-test each battery type in accordance with the applicable row of Table 1-4 and document the results as PSMP evidence." },
      { ref: "R2, p.5", title: "Requirement R2 — performance-based intervals",
        text: "An entity that elects a performance-based maintenance approach instead of fixed time-based intervals must follow the sampling and evaluation procedure in Attachment A to establish and justify its intervals from a statistically representative population of components, and must revert a component population to time-based intervals if the performance-based population no longer meets the required evidence threshold." },
      { ref: "R3, p.5", title: "Requirement R3 — time-based maintenance activities",
        text: "For every component maintained on a time-based basis, the entity must perform the minimum maintenance activities listed in the applicable Table 1 row within the maximum allowed interval for that component type, and must retain records sufficient to demonstrate the activity was completed inside the required window — a lapsed interval with no completed activity is a documented instance of non-compliance." },
      { ref: "Section 4.2, p.6", title: "Applicability — which components are in scope",
        text: "The standard applies to Protection Systems that trip the interrupting device(s) directly, associated with the Bulk Electric System, including but not limited to relays, communications systems necessary for correct operation of protective functions, voltage and current sensing devices, station dc supply, and control circuitry from the protective relay through the trip coil(s) of the interrupting device." },
    ],
  },
  {
    id: "sel411", sourceId: "SET-411L-TR12", title: "Line Relay Setting Sheet — Transmission Line 12 / Bus 3",
    category: "Relay Settings", roles: ["protection"],
    entityScope: "Protection Engineering — Substation TR-12",
    summary: "Applied settings for the primary microprocessor line relay protecting Transmission Line 12 between Bus 3 and the adjacent terminal.",
    passages: [
      { ref: "General, p.1", title: "Application summary",
        text: "This relay serves as primary protection for Transmission Line 12, a 230 kV circuit between Bus 3 and the Ridgeline terminal, roughly 41 line-miles. It provides line current differential as the primary scheme with stepped-distance and directional overcurrent as backup, and is set to coordinate with the remote-end relay over a dedicated fiber channel." },
      { ref: "Line 12 / Bus 3, p.2", title: "Line differential and CT data",
        text: "Line current differential (87L) is enabled with a restraint slope of 30 percent and a minimum pickup of 0.30 per unit on a 2000:5 CT ratio at both terminals. Communications use direct fiber with a channel round-trip time under 5 milliseconds, alarmed if round-trip delay exceeds 10 milliseconds. Charging current compensation is enabled given the line's length." },
      { ref: "Zone settings, p.2", title: "Distance element reach",
        text: "Zone 1 mho reach is set to 80 percent of line impedance with instantaneous tripping and no intentional time delay. Zone 2 reach is 120 percent of line impedance with a 0.30 second coordination delay to allow the remote breaker to clear first. Zone 3 is reverse-looking and provides time-delayed backup for the adjacent bus, set for 0.75 second delay." },
      { ref: "Overcurrent backup, p.3", title: "Directional overcurrent backup elements",
        text: "Phase and ground directional overcurrent elements are enabled as a backup to distance and differential protection, set above maximum expected load current with a definite-time delay coordinated to clear after Zone 2 but before upstream transmission-level backup. Ground overcurrent pickup accounts for the system's grounding configuration at this bus." },
      { ref: "Logic and alarms, p.4", title: "Trip logic and supervisory alarms",
        text: "Trip output requires either an internal protection element pickup or a valid transfer trip receive, subject to loss-of-potential and loss-of-channel supervision that blocks distance elements when a fuse-fail condition is detected. Relay self-test alarms (power supply, settings checksum, IRIG-B loss) report to the station RTU for continuous monitoring, which is what qualifies this relay for the extended 12-year PRC-005-6 maintenance interval." },
    ],
  },
  {
    id: "blackstart", sourceId: "OP-BS-014", title: "Black-Start Restoration Switching Procedure",
    category: "Operating Procedure", roles: ["field", "protection"],
    entityScope: "System Restoration — Control Center and Field Crews",
    summary: "Step-by-step sequence for energizing the cranking path and restoring load after a full or partial system blackout.",
    passages: [
      { ref: "Prerequisites, p.1", title: "Before starting",
        text: "Confirm the designated black-start unit is available and fueled, all switching orders for the restoration path are pre-approved, and the system operator has formally authorized restoration to begin. Establish and confirm clear radio or phone contact between the generating plant, the substations along the cranking path, and the control center before any switching begins." },
      { ref: "Step sequence, p.2", title: "Cranking path energization",
        text: "Energize the cranking path from the black-start unit toward the target generating station before picking up any load. Each breaker along the path is closed only after the previous section's voltage and phase rotation are confirmed correct. Do not parallel with any other source until synchronizing quantities have been verified at the point of interconnection." },
      { ref: "Step sequence, p.3", title: "Synchronizing and initial load pickup",
        text: "Verify the generator is synchronized to the restored bus, confirming voltage, frequency, and phase angle are within the synchronizing relay's window before closing the synchronizing breaker. Once paralleled, pick up load in small, pre-planned blocks — typically no more than 10 percent of the black-start unit's rated capacity per step — to avoid tripping the unit on overload or underfrequency." },
      { ref: "Monitoring, p.4", title: "Frequency and voltage monitoring during restoration",
        text: "Throughout restoration, continuously monitor system frequency and voltage at the control center and hold each load block for a stabilization period before proceeding to the next. If frequency deviates outside the pre-defined restoration band, halt load pickup and allow governor response to recover before continuing; do not add additional load blocks during an active deviation." },
      { ref: "Communications, p.5", title: "Communication and logging requirements",
        text: "Every switching step is read back and confirmed between the field crew and the control center operator before execution, and logged with timestamp, device, and action on the master restoration log. This log becomes the primary post-event record used for the after-action review and for any NERC reportable-event documentation." },
    ],
  },
  {
    id: "cip011", sourceId: "CIP-011-3", title: "Information Protection (BCSI)",
    category: "NERC CIP", roles: ["compliance"],
    entityScope: "All Responsible Entity registrations holding BCSI",
    effectiveDate: "Effective Jan 1, 2024",
    summary: "Requires a documented program to identify and protect BES Cyber System Information in storage, transit, and use, including at disposal.",
    passages: [
      { ref: "R1, p.4", title: "Requirement R1 — information protection program",
        text: "Each Responsible Entity must implement one or more documented information protection program(s) for BES Cyber System Information (BCSI) covering the applicable systems identified in CIP-011-3 Table R1. The program must collectively address every applicable requirement part in that table, including how BCSI is identified and how it is protected in storage, in transit, and in use." },
      { ref: "R1 Part 1.1, p.4", title: "Part 1.1 — identifying BCSI",
        text: "The entity must have a method to identify information that qualifies as BCSI — information about the BES Cyber System that could be used to gain unauthorized access or pose a security threat, such as network topology diagrams, security configurations, or cyber asset inventories tied to BES Cyber Systems." },
      { ref: "R1 Part 1.2, p.4", title: "Part 1.2 — protecting and handling BCSI",
        text: "The entity must apply electronic and/or physical methods to protect and securely handle BCSI to mitigate the risk of compromising confidentiality, whether the information is held on entity-owned systems or in a third-party or cloud-hosted environment, consistent with the entity's designated CIP Senior Manager-approved protection program." },
      { ref: "R2, p.5", title: "Requirement R2 — reuse and disposal",
        text: "Prior to the release for reuse or the disposal of applicable Cyber Assets or storage media that contain or once contained BCSI, the entity must take action to prevent the unauthorized retrieval of that information — through data destruction, sanitization, encryption key destruction, or physical destruction of the media — and must retain evidence of the action taken." },
      { ref: "Evidence and audit, p.6", title: "Evidence expected during a compliance audit",
        text: "Auditors typically expect the program document itself, plus supporting evidence such as access logs, encryption configuration exports, media sanitization or destruction certificates, and change records showing the protection program was actually followed for the audit period — not only that the policy exists on paper." },
    ],
  },
  {
    id: "xfmr", sourceId: "CHK-XFMR-07", title: "Power Transformer Energization Checklist",
    category: "Checklist", roles: ["field", "protection"],
    entityScope: "Substation Commissioning and Return-to-Service",
    summary: "Pre- and post-energization checks for large power transformers, including protection and cooling verification.",
    passages: [
      { ref: "Pre-energization, p.1", title: "Protection and control checks before energizing",
        text: "Verify the sudden pressure relay is in service and not blocked or bypassed, confirm differential and overcurrent protection settings match the approved setting sheet, and check that all trip and alarm contacts are wired and tested. Confirm the load tap changer is on the correct position for the expected voltage before energization." },
      { ref: "Pre-energization, p.1", title: "Cooling and oil system checks",
        text: "Confirm cooling fans and pumps are available and their control logic is set to automatic, verify oil level is within the normal range on the sight gauge at the current ambient temperature, and check that no active oil, gas, or moisture alarms are present on the monitoring system before proceeding." },
      { ref: "Energization, p.2", title: "Energization and inrush expectations",
        text: "Account for magnetizing inrush current on energization, which can be several times the transformer's rated current and may briefly depress bus voltage; this is expected and protection settings are coordinated to ride through normal inrush without misoperating. If a relay does trip on the first energization attempt, do not immediately re-close without reviewing the event record." },
      { ref: "Post-energization, p.3", title: "Immediate post-energization checks",
        text: "Confirm no relay targets or alarms are present, verify oil temperature and pressure readings are stable and trending normally, and check that the load tap changer responds correctly to a manual raise/lower command before releasing the transformer to automatic voltage control." },
      { ref: "Post-energization, p.3", title: "Extended monitoring before normal service",
        text: "Monitor dissolved-gas and load current trends for the first 24 hours after energization before considering the unit fully in normal service, and file the energization record — including relay targets checked, oil readings, and any anomalies — with the substation commissioning package." },
    ],
  },
  {
    id: "switchorder", sourceId: "FORM-SO-3", title: "Substation Switching Order Template",
    category: "Form", roles: ["field"],
    entityScope: "Field Switching Operations",
    summary: "Standard format and verification requirements for writing and executing a substation switching order.",
    passages: [
      { ref: "Format, p.1", title: "Switching step format",
        text: "Each switching step lists the specific device by its station and equipment number, the action to be taken (open, close, apply/remove ground, apply/remove tag), and the required verification before the step is marked complete. Steps are numbered sequentially and executed strictly in order unless the order explicitly allows parallel steps." },
      { ref: "Isolation, p.1", title: "Isolation and hold tags",
        text: "Isolation points must be opened and visually or electrically verified open before any hold tag is applied, and protective grounds are applied only after isolation and an absence-of-voltage test at the work location. Every hold tag references the switching order number and the name of the person who applied it." },
      { ref: "Verification, p.2", title: "Independent verification",
        text: "Every step is independently checked by a second qualified person who did not perform the switching action — a documented two-person verification — before the next step in the order proceeds. For remotely-operated devices, verification uses SCADA status indication cross-checked against the expected state." },
      { ref: "Closing the order, p.2", title: "Closing out the switching order",
        text: "The order is not considered closed until all hold tags applied under it have been removed and formally accounted for, all grounds have been removed and verified, and the issuing operator has confirmed the equipment configuration matches the as-left one-line diagram. An incomplete order must remain open and logged as active until every step is reconciled." },
    ],
  },
  {
    id: "cip007", sourceId: "CIP-007-6", title: "Cyber Security — System Security Management",
    category: "NERC CIP", roles: ["compliance"],
    entityScope: "BES Cyber Systems and associated Electronic Access Control Systems",
    effectiveDate: "Effective Jul 1, 2016",
    summary: "Requires port/service hardening, patch management, malware prevention, security event monitoring, and access control on applicable BES Cyber Systems.",
    passages: [
      { ref: "R1, p.5", title: "Requirement R1 — ports and services",
        text: "The entity must determine and document the logical network accessible ports and services necessary for normal and emergency operation of each applicable Cyber Asset, and must disable or otherwise prevent access to all other ports and services that are not needed, to reduce the system's attack surface." },
      { ref: "R2, p.7", title: "Requirement R2 — security patch management",
        text: "The entity must establish, document, and implement a security patch management process for tracking, evaluating, and installing applicable cyber security patches for all applicable Cyber Assets, on a defined cadence, including a documented evaluation of each patch's applicability within 35 calendar days of its release." },
      { ref: "R3, p.9", title: "Requirement R3 — malicious code prevention",
        text: "The entity must deploy method(s) to deter, detect, or prevent malicious code on applicable Cyber Assets, and must have a process to mitigate the threat of detected malicious code — this may include antivirus/anti-malware tooling, application allow-listing, or other technically appropriate compensating controls where traditional antivirus is not feasible." },
      { ref: "R4, p.11", title: "Requirement R4 — security event monitoring",
        text: "The entity must log security events that could indicate a compromise or an attempt to compromise applicable Cyber Assets, generate alerts for detected malicious activity where technically feasible, and review a summary or sampling of logged events at least every 15 calendar days to identify undetected cyber security incidents." },
      { ref: "R5, p.13", title: "Requirement R5 — system access control",
        text: "The entity must enforce authentication for interactive user access, enforce password complexity or an equivalent technical control, limit the number of unsuccessful authentication attempts or generate an alert after a threshold is reached, and change default or generic account passwords prior to putting an applicable Cyber Asset into service." },
      { ref: "Evidence and audit, p.14", title: "Common audit evidence gaps",
        text: "The most common audit findings on CIP-007-6 involve incomplete port/service justification documentation for newly commissioned assets, and patch evaluations that were performed late or not documented within the 35-day window — both are process gaps rather than technical control failures, and are the fastest items for a compliance analyst to check first." },
    ],
  },
  {
    id: "grounds", sourceId: "OP-GND-05", title: "Personal Protective Grounds Procedure",
    category: "Operating Procedure", roles: ["field", "protection"],
    entityScope: "Field Switching and Maintenance Crews",
    summary: "Required sequence and sizing rules for applying and removing personal protective grounds during de-energized work.",
    passages: [
      { ref: "Testing, p.1", title: "Testing before grounding",
        text: "Test the conductor for absence of voltage using a rated voltage detector immediately before applying protective grounds, at the specific location where the grounds will be attached — a test performed earlier in the switching sequence or at a different location does not satisfy this requirement." },
      { ref: "Application, p.2", title: "Applying protective grounds",
        text: "Apply the ground-end connection first, then the line-end connection, always using an approved hot stick rather than direct hand contact. Protective grounds must be sized for the available fault current at the work location, using the entity's published fault-current tables for that substation or line section." },
      { ref: "Placement, p.2", title: "Equipotential zone placement",
        text: "Grounds are applied on both sides of the work zone to create an equipotential area that protects personnel even if the line is inadvertently re-energized. On longer line sections, additional intermediate grounds may be required per the entity's minimum approach and grounding distance tables." },
      { ref: "Removal, p.3", title: "Removing protective grounds",
        text: "Grounds are removed in the reverse order of application — line-end connection first, then ground-end — using the same hot stick technique. Removal is the final step before a line or bus can be returned to service, and must be verified complete and logged before any closing switching step proceeds." },
    ],
  },
  {
    id: "top001", sourceId: "TOP-001-5", title: "Transmission Operations",
    category: "NERC Standard", roles: ["protection", "compliance"],
    entityScope: "Transmission Operator (TOP) / Balancing Authority (BA)",
    effectiveDate: "Effective Oct 1, 2020",
    summary: "Establishes the real-time operating authority and reliability obligations of Transmission Operators and Balancing Authorities.",
    passages: [
      { ref: "R1, p.6", title: "Requirement R1 — TOP reliability authority",
        text: "Each Transmission Operator shall act to maintain the reliability of its Transmission Operator Area, either through its own actions or by issuing Operating Instructions to entities within its area — this is the core real-time authority the standard grants and requires the TOP to exercise when reliability is threatened." },
      { ref: "R2, p.6", title: "Requirement R2 — BA reliability authority",
        text: "Each Balancing Authority shall act to maintain the reliability of its Balancing Authority Area through its own actions or by issuing Operating Instructions, mirroring the TOP's obligation under R1 but scoped to balancing (generation/load/interchange) reliability rather than transmission topology." },
      { ref: "Operating processes, p.9", title: "Operating processes, procedures, and plans",
        text: "The Transmission Operator must have documented Operating Processes, Operating Procedures, or Operating Plans covering both current-day and next-day reliability analysis of its area, including how it identifies and prepares for anticipated System Operating Limit or Interconnection Reliability Operating Limit exceedances before they occur." },
      { ref: "Situational awareness, p.11", title: "Real-time monitoring and situational awareness",
        text: "The TOP must monitor Facility loading and voltage in real time using data with a maximum age appropriate to its operating environment, and must maintain the tools and staffing needed to recognize actual or expected System Operating Limit exceedances promptly enough to take corrective action." },
      { ref: "Operating Instructions, p.13", title: "Issuing and complying with Operating Instructions",
        text: "An Operating Instruction issued under this standard must be communicated clearly, using three-part communication where required, and the receiving entity is obligated to comply unless doing so would violate safety, equipment, regulatory, or statutory requirements — in which case the receiving entity must promptly inform the issuer it cannot comply and why." },
    ],
  },
  {
    id: "bal001", sourceId: "BAL-001-2", title: "Real Power Balancing Control Performance",
    category: "NERC Standard", roles: ["compliance"],
    entityScope: "Balancing Authority (BA)",
    effectiveDate: "Effective Jul 1, 2016",
    summary: "Sets the frequency- and ACE-based performance obligations a Balancing Authority must meet in real time.",
    passages: [
      { ref: "R1, p.4", title: "Requirement R1 — CPS1 performance",
        text: "Each Balancing Authority, or its Reserve Sharing Group, must maintain a rolling 12-month Control Performance Standard 1 (CPS1) score that meets or exceeds the bound published for its Interconnection, measuring how closely the BA's Area Control Error tracks frequency deviation over time rather than on any single instant." },
      { ref: "R2, p.5", title: "Requirement R2 — Balancing Authority ACE Limit (BAAL)",
        text: "Each Balancing Authority shall operate such that its clock-minute average of Reporting ACE does not exceed its Balancing Authority ACE Limit (BAAL) for more than 30 consecutive clock-minutes, calculated per Attachment 2 for the Interconnection in which it operates. BAAL replaced the older CPS2 measure with a dynamic, frequency-referenced limit." },
      { ref: "BAAL derivation, p.7", title: "How BAAL is derived",
        text: "BAAL values are unique to each Balancing Authority and Interconnection, derived from the Interconnection's Frequency Trigger Limit (FTL) so that the limit tightens automatically as Interconnection frequency deviates further from scheduled — meaning a BA's allowable ACE excursion shrinks precisely when system-wide frequency conditions are already stressed." },
      { ref: "Reporting, p.9", title: "Reporting and evidence",
        text: "Compliance is demonstrated through Reliability Coordinator or Interconnection-level performance reporting rather than self-generated logs alone; a compliance analyst preparing for an audit should reconcile the entity's internal ACE archive against the Reliability Coordinator's published performance summary for the audit period before submitting evidence." },
    ],
  },
];

export function visibleDocs(docs, role) {
  return docs.filter((d) => d.roles.includes(role));
}
```

## `src/data/examples.js`

```jsx
export const EXAMPLES = [
  "PRC-005 maintenance interval for protection relays",
  "black start cranking path energization sequence",
  "transformer energization inrush checklist",
  "protective grounds application order",
];
```

---

# Components

## `src/components/AdminView.jsx`

```jsx
import { LayoutDashboard, Activity } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";
import { band } from "../lib/retrieval.js";
import Metric from "./Metric.jsx";

export default function AdminView({ log, feedbackStats }) {
  const { T, radius } = useTheme();
  const flagged = log.filter((e) => e.reason !== "ok");
  const avgConf = log.length ? Math.round(log.reduce((a, e) => a + e.confidence, 0) / log.length) : 0;
  const declineRate = log.length ? Math.round((log.filter((e) => e.reason === "unanswered").length / log.length) * 100) : 0;
  return (
    <div className="gp-card" style={{ maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 18 }}>
        <div style={{ width: 30, height: 30, borderRadius: radius.pill, background: T.brand + "1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LayoutDashboard size={15} color={T.brand} />
        </div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: -.2, color: T.ink }}>Admin dashboard</h2>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <Metric label="Total searches" value={log.length} />
        <Metric label="Flagged / low-confidence" value={flagged.length} color={flagged.length ? T.amber : T.ink} />
        <Metric label="Avg. confidence" value={log.length ? avgConf + "%" : "—"} />
        <Metric label="Decline rate" value={log.length ? declineRate + "%" : "—"} />
        <Metric label="Helpful votes" value={feedbackStats.up} color={T.green} />
      </div>

      <div style={{ fontSize: 12, fontWeight: 700, color: T.ink2, textTransform: "uppercase", letterSpacing: .5, marginBottom: 10 }}>
        Low-confidence &amp; unanswered queries
      </div>
      {flagged.length === 0 ? (
        <div style={{ border: `1px dashed ${T.line}`, borderRadius: radius.lg, padding: 32, textAlign: "center", color: T.faint, fontSize: 13.5 }}>
          <Activity size={22} style={{ marginBottom: 8 }} />
          <div>No flagged queries yet. Anything under 60% confidence, or with no matching source, lands here for a content owner to act on.</div>
        </div>
      ) : (
        <div style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, overflow: "hidden", boxShadow: T.shadowSm }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 110px 110px", background: T.panelAlt,
            borderBottom: `1px solid ${T.line}`, padding: "10px 16px", fontSize: 11, fontWeight: 700, color: T.sub, textTransform: "uppercase", letterSpacing: .5 }}>
            <div>Query</div><div>Role</div><div>Confidence</div><div>Reason</div>
          </div>
          {flagged.slice().reverse().map((e, i) => {
            const b = band(e.confidence, T);
            return (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 120px 110px 110px", padding: "12px 16px",
                borderBottom: i < flagged.length - 1 ? `1px solid ${T.lineSoft}` : "none", alignItems: "center", background: T.panel }}>
                <div style={{ fontSize: 13.5, color: T.ink, paddingRight: 10 }}>{e.query}</div>
                <div style={{ fontSize: 12.5, color: ROLES[e.role].color, fontWeight: 600 }}>{ROLES[e.role].short}</div>
                <div style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 700, color: b.color }}>
                  {e.reason === "unanswered" ? "—" : e.confidence + "%"}
                </div>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: radius.pill,
                    background: e.reason === "unanswered" ? T.redBg : T.amberBg, color: e.reason === "unanswered" ? T.red : T.amber }}>
                    {e.reason === "unanswered" ? "Unanswered" : "Low conf."}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

## `src/components/AnswerCard.jsx`

```jsx
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { band } from "../lib/retrieval.js";
import DeclineCard from "./DeclineCard.jsx";
import ConfidenceGauge from "./ConfidenceGauge.jsx";
import CitationChip from "./CitationChip.jsx";
import FeedbackBar from "./FeedbackBar.jsx";
import InstrumentReadout from "./InstrumentReadout.jsx";

export default function AnswerCard({ result, feedback, onVote, onOpenSource, compact }) {
  const { T, radius } = useTheme();
  if (result.declined) return <DeclineCard result={result} />;
  const b = band(result.confidence, T);
  const m = result.match;
  return (
    <div className="gp-card" style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel, overflow: "hidden", boxShadow: T.shadowSm }}>
      <div style={{ padding: compact ? "18px 18px 16px" : "18px 20px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: radius.pill, background: b.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CheckCircle2 size={13} color={b.color} />
            </div>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: b.color, textTransform: "uppercase", letterSpacing: .5 }}>{b.label}</span>
          </div>
          <ConfidenceGauge conf={result.confidence} />
        </div>

        <p style={{ margin: "0 0 16px", fontSize: compact ? 17 : 15.5, lineHeight: 1.65, color: T.ink, fontWeight: 400 }}>
          {result.answer}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: T.faint, textTransform: "uppercase", letterSpacing: .6, fontWeight: 600 }}>Source</span>
          <CitationChip doc={m.doc} passage={m.passage} onOpen={() => onOpenSource(m.doc, m.passageIndex)} />
        </div>
      </div>

      {result.confidence < 60 && (
        <div style={{ padding: "9px 20px", background: T.amberBg, borderTop: `1px solid ${T.line}`, fontSize: 12.5, color: T.amber, display: "flex", alignItems: "center", gap: 7 }}>
          <AlertTriangle size={13} /> Below the 60% threshold. Flagged to the admin dashboard for review.
        </div>
      )}

      <div style={{ padding: "12px 20px", borderTop: `1px solid ${T.lineSoft}`, background: T.panelAlt,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <FeedbackBar value={feedback} onVote={onVote} />
        <InstrumentReadout ms={result.searchMs} />
      </div>
    </div>
  );
}
```

## `src/components/CitationChip.jsx`

```jsx
import { FileText, ChevronRight } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function CitationChip({ doc, passage, onOpen }) {
  const { T, radius } = useTheme();
  return (
    <button className="gp-btn gp-focus gp-hover" onClick={onOpen} title="Open source to this passage"
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, background: T.panelAlt,
        border: `1px solid ${T.line}`, borderRadius: radius.pill, padding: "5px 11px 5px 9px",
        fontFamily: T.mono, fontSize: 12, color: T.brand, fontWeight: 600,
      }}>
      <FileText size={12} />
      {doc.sourceId} <span style={{ color: T.faint }}>·</span>
      <span style={{ color: T.sub, fontWeight: 500 }}>{passage.ref}</span>
      <ChevronRight size={12} color={T.faint} />
    </button>
  );
}
```

## `src/components/ConfidenceGauge.jsx`

```jsx
import { useTheme } from "../ThemeContext.jsx";
import { band } from "../lib/retrieval.js";

export default function ConfidenceGauge({ conf }) {
  const { T } = useTheme();
  const b = band(conf, T);
  const cells = 10, filled = Math.round((conf / 100) * cells);
  return (
    <div role="meter" aria-valuenow={conf} aria-valuemin={0} aria-valuemax={100}
      aria-label={`Confidence ${conf} percent, ${b.label.toLowerCase()}`}
      style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div aria-hidden="true" style={{ display: "flex", gap: 2.5 }}>
        {Array.from({ length: cells }).map((_, i) => (
          <div key={i} style={{
            width: 5, height: 14, borderRadius: 2,
            background: i < filled ? b.color : T.lineSoft,
            transition: "background 260ms ease",
          }} />
        ))}
      </div>
      <span style={{ fontFamily: T.mono, fontSize: 12.5, fontWeight: 600, color: b.color, fontVariantNumeric: "tabular-nums" }}>
        {conf}%
      </span>
    </div>
  );
}
```

## `src/components/DeclineCard.jsx`

```jsx
import { AlertTriangle } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function DeclineCard({ result }) {
  const { T, radius } = useTheme();
  return (
    <div className="gp-card" style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, padding: 18, background: T.panel, boxShadow: T.shadowSm }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 8 }}>
        <div style={{ width: 26, height: 26, borderRadius: radius.pill, background: T.redBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <AlertTriangle size={14} color={T.red} />
        </div>
        <span style={{ fontWeight: 700, color: T.ink, fontSize: 14.5 }}>No source covers this</span>
      </div>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: T.ink2 }}>
        I could not find a document in this workspace that answers <strong>“{result.query}”</strong> well enough to cite.
        Rather than guess, GridPilot declines. Try rephrasing with equipment names, standard numbers, or procedure terms, or ask an admin to add the source document.
      </p>
      <div style={{ marginTop: 10, fontSize: 12, color: T.faint }}>
        Logged to the admin dashboard as an unanswered query.
      </div>
    </div>
  );
}
```

## `src/components/DesktopSearch.jsx`

```jsx
import { Search } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";
import { EXAMPLES } from "../data/examples.js";
import { useIsCompact } from "../hooks/useMediaQuery.js";
import SearchBar from "./SearchBar.jsx";
import AnswerCard from "./AnswerCard.jsx";
import SourcePane from "./SourcePane.jsx";
import SearchSkeleton from "./SearchSkeleton.jsx";

export default function DesktopSearch({ role, query, setQuery, onRun, result, loading, feedback, onVote, openDoc, setOpenDoc, docs }) {
  const { T, radius } = useTheme();
  const isCompact = useIsCompact();
  const roleColor = ROLES[role].color;
  const openObj = openDoc ? docs.find((d) => d.id === openDoc.docId) : null;

  const resultsColumn = (
    <div className="gp-scroll" style={{ overflowY: isCompact ? "visible" : "auto", paddingRight: isCompact ? 0 : 4 }}>
      <SearchBar query={query} setQuery={setQuery} onRun={onRun} roleColor={roleColor} />
      {!result && !loading && (
        <div style={{ marginTop: 22 }}>
          <div style={{ fontSize: 11.5, color: T.faint, textTransform: "uppercase", letterSpacing: .6, fontWeight: 600, marginBottom: 10 }}>Try asking</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {EXAMPLES.map((ex) => (
              <button key={ex} className="gp-btn gp-focus gp-hover" onClick={() => { setQuery(ex); onRun(ex); }}
                style={{ textAlign: "left", background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.md,
                  padding: "12px 14px", fontSize: 13.5, color: T.ink2, display: "flex", alignItems: "center", gap: 9 }}>
                <Search size={14} color={T.faint} aria-hidden="true" /> {ex}
              </button>
            ))}
          </div>
        </div>
      )}
      {loading && <div style={{ marginTop: 16 }}><SearchSkeleton /></div>}
      {result && !loading && (
        <div style={{ marginTop: 16 }}>
          <AnswerCard result={result} feedback={feedback} onVote={onVote}
            onOpenSource={(d, i) => setOpenDoc({ docId: d.id, passageIndex: i })} />
        </div>
      )}
    </div>
  );

  if (isCompact) {
    // phone: one column; the source viewer appears below the answer when a citation is opened
    return (
      <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
        {resultsColumn}
        {openObj && (
          <div style={{ marginTop: 14, border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel, overflow: "hidden", boxShadow: T.shadowSm }}>
            <SourcePane doc={openObj} activeIndex={openDoc ? openDoc.passageIndex : -1} onClose={() => setOpenDoc(null)} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, height: "100%" }}>
      {resultsColumn}
      <div style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel, overflow: "hidden", boxShadow: T.shadowSm }}>
        <SourcePane doc={openObj} activeIndex={openDoc ? openDoc.passageIndex : -1} onClose={() => setOpenDoc(null)} />
      </div>
    </div>
  );
}
```

## `src/components/FeedbackBar.jsx`

```jsx
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function FeedbackBar({ value, onVote }) {
  const { T, radius } = useTheme();
  const btn = (kind, Icon, on) => (
    <button className="gp-btn gp-focus" onClick={() => onVote(value === kind ? null : kind)}
      aria-pressed={value === kind}
      title={kind === "up" ? "Answer was helpful" : "Answer needs work"}
      style={{
        display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 10px",
        borderRadius: radius.sm, border: `1px solid ${value === kind ? on : T.line}`,
        background: value === kind ? (kind === "up" ? T.greenBg : T.redBg) : T.panel,
        color: value === kind ? on : T.sub, fontSize: 12, fontWeight: 600,
      }}>
      <Icon size={13} /> {kind === "up" ? "Helpful" : "Needs work"}
    </button>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 12, color: T.faint }}>Useful?</span>
      {btn("up", ThumbsUp, T.green)}
      {btn("down", ThumbsDown, T.red)}
    </div>
  );
}
```

## `src/components/FieldSearch.jsx`

```jsx
import { useState, useEffect } from "react";
import { HardHat } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";
import { EXAMPLES } from "../data/examples.js";
import SearchBar from "./SearchBar.jsx";
import AnswerCard from "./AnswerCard.jsx";
import SourcePane from "./SourcePane.jsx";
import SearchSkeleton from "./SearchSkeleton.jsx";

export default function FieldSearch({ role, query, setQuery, onRun, result, loading, feedback, onVote }) {
  const { T, radius } = useTheme();
  const roleColor = ROLES[role].color;
  const [expanded, setExpanded] = useState(false);
  useEffect(() => { setExpanded(false); }, [result]);
  const m = result && !result.declined ? result.match : null;
  return (
    <div className="gp-scroll" style={{ maxWidth: 620, margin: "0 auto", height: "100%", overflowY: "auto" }}>
      <div style={{ background: roleColor, color: "#fff", borderRadius: radius.lg, padding: "14px 18px", marginBottom: 16,
        display: "flex", alignItems: "center", gap: 10 }}>
        <HardHat size={20} />
        <div style={{ fontSize: 14, fontWeight: 600 }}>Field mode: large text, one column, tap to open source.</div>
      </div>
      <SearchBar query={query} setQuery={setQuery} onRun={onRun} roleColor={roleColor} big />
      {!result && !loading && (
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
          {EXAMPLES.slice(0, 3).map((ex) => (
            <button key={ex} className="gp-btn gp-focus gp-hover" onClick={() => { setQuery(ex); onRun(ex); }}
              style={{ textAlign: "left", background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.lg,
                padding: "18px 18px", fontSize: 16, color: T.ink2, minHeight: 60 }}>
              {ex}
            </button>
          ))}
        </div>
      )}
      {loading && <div style={{ marginTop: 16 }}><SearchSkeleton compact /></div>}
      {result && !loading && (
        <div style={{ marginTop: 16 }}>
          <AnswerCard result={result} feedback={feedback} onVote={onVote} compact
            onOpenSource={() => setExpanded(true)} />
          {m && expanded && (
            <div style={{ marginTop: 14, border: `1px solid ${T.line}`, borderRadius: radius.lg, overflow: "hidden", background: T.panel, boxShadow: T.shadowSm }}>
              <SourcePane doc={m.doc} activeIndex={m.passageIndex} onClose={() => setExpanded(false)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

## `src/components/InstrumentReadout.jsx`

```jsx
import { Clock } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function InstrumentReadout({ ms }) {
  const { T, radius } = useTheme();
  const secs = (ms / 1000).toFixed(1);
  const savedMin = Math.max(0, (22 - ms / 60000)).toFixed(0);
  return (
    <div style={{ display: "flex", alignItems: "stretch", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: T.panelAlt, borderRadius: radius.sm }}>
        <Clock size={13} color={T.brand} />
        <span style={{ fontFamily: T.mono, fontWeight: 700, fontSize: 13, color: T.ink, fontVariantNumeric: "tabular-nums" }}>{secs}s</span>
        <span style={{ fontSize: 10.5, color: T.faint, textTransform: "uppercase", letterSpacing: .5 }}>lookup</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: T.greenBg, borderRadius: radius.sm }}>
        <span style={{ fontFamily: T.mono, fontWeight: 700, fontSize: 12, color: T.green }}>~{savedMin} min</span>
        <span style={{ fontSize: 10.5, color: T.green, textTransform: "uppercase", letterSpacing: .5 }}>saved</span>
      </div>
    </div>
  );
}
```

## `src/components/Library.jsx`

```jsx
import { useMemo, useState } from "react";
import { ArrowLeft, FileText, Plus, Search as SearchIcon, Layers } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { visibleDocs } from "../data/seedDocs.js";

function DocCard({ doc, onOpen }) {
  const { T, radius } = useTheme();
  return (
    <button className="gp-btn gp-focus gp-hover gp-card" onClick={onOpen}
      style={{
        textAlign: "left", background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.lg,
        padding: 18, boxShadow: T.shadowSm, display: "flex", flexDirection: "column", gap: 10, height: "100%",
      }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{
          fontSize: 10.5, fontWeight: 700, color: T.brand, background: T.brand + "1A",
          borderRadius: radius.pill, padding: "3px 9px", textTransform: "uppercase", letterSpacing: .5,
        }}>{doc.category}</span>
        <span style={{ fontSize: 11, color: T.faint, fontFamily: T.mono }}>{doc.passages.length} sections</span>
      </div>
      <div>
        <div style={{ fontFamily: T.mono, fontSize: 11.5, color: T.sub, fontWeight: 600, marginBottom: 3 }}>{doc.sourceId}</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: T.ink, lineHeight: 1.3 }}>{doc.title}</div>
      </div>
      {doc.summary && (
        <p style={{ margin: 0, fontSize: 12.5, color: T.sub, lineHeight: 1.5, flex: 1 }}>{doc.summary}</p>
      )}
      {doc.entityScope && (
        <div style={{ fontSize: 11, color: T.faint, borderTop: `1px solid ${T.lineSoft}`, paddingTop: 9 }}>{doc.entityScope}</div>
      )}
    </button>
  );
}

function DocReader({ doc, onBack }) {
  const { T, radius } = useTheme();
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <button className="gp-btn gp-focus gp-hover" onClick={onBack}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start",
          fontSize: 13, fontWeight: 600, color: T.brand, padding: "6px 10px 6px 6px", borderRadius: radius.sm, marginBottom: 12,
        }}>
        <ArrowLeft size={15} /> Library
      </button>

      <div className="gp-card gp-scroll" style={{
        flex: 1, minHeight: 0, overflowY: "auto", background: T.panel, border: `1px solid ${T.line}`,
        borderRadius: radius.lg, boxShadow: T.shadowSm,
      }}>
        <div style={{ padding: "20px 24px", borderBottom: `1px solid ${T.line}`, background: T.panelAlt, position: "sticky", top: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{
              fontSize: 10.5, fontWeight: 700, color: T.brand, background: T.brand + "1A",
              borderRadius: radius.pill, padding: "3px 9px", textTransform: "uppercase", letterSpacing: .5,
            }}>{doc.category}</span>
            <span style={{ fontFamily: T.mono, fontSize: 12, color: T.sub, fontWeight: 600 }}>{doc.sourceId}</span>
          </div>
          <h2 style={{ margin: "0 0 6px", fontSize: 21, fontWeight: 700, letterSpacing: -.3, color: T.ink }}>{doc.title}</h2>
          {doc.summary && <p style={{ margin: "0 0 8px", fontSize: 13.5, color: T.sub, lineHeight: 1.55, maxWidth: 640 }}>{doc.summary}</p>}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 11.5, color: T.faint }}>
            {doc.entityScope && <span>Scope: {doc.entityScope}</span>}
            {doc.effectiveDate && <span>{doc.effectiveDate}</span>}
          </div>
        </div>

        <div style={{ padding: "18px 24px 28px" }}>
          {doc.passages.map((p, i) => (
            <div key={i} style={{
              padding: "14px 16px", marginBottom: 12, borderRadius: radius.md,
              border: `1px solid ${T.lineSoft}`, background: T.panelAlt,
            }}>
              <div style={{ fontFamily: T.mono, fontSize: 11, color: T.faint, marginBottom: 5 }}>{p.ref}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.ink2, marginBottom: 5 }}>{p.title}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.65, color: T.ink }}>{p.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Library({ role, docs, onAddSource }) {
  const { T, radius } = useTheme();
  const [activeId, setActiveId] = useState(null);
  const [filter, setFilter] = useState("");

  const visible = useMemo(() => visibleDocs(docs, role), [docs, role]);
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return visible;
    return visible.filter((d) =>
      d.title.toLowerCase().includes(q) || d.sourceId.toLowerCase().includes(q) || d.category.toLowerCase().includes(q));
  }, [visible, filter]);

  const active = activeId ? docs.find((d) => d.id === activeId) : null;

  if (active) {
    return <DocReader doc={active} onBack={() => setActiveId(null)} />;
  }

  return (
    <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 360 }}>
          <SearchIcon size={14} color={T.faint} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input className="gp-input gp-focus" value={filter} onChange={(e) => setFilter(e.target.value)}
            type="search" aria-label="Filter documents" maxLength={120}
            placeholder="Filter by title, ID, or category..."
            style={{
              width: "100%", fontFamily: T.sans, fontSize: 13.5, padding: "9px 12px 9px 32px",
              border: `1px solid ${T.line}`, borderRadius: radius.pill, color: T.ink, background: T.panel,
            }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: T.faint }}>
          <Layers size={13} /> {filtered.length} of {visible.length} documents visible to your role
        </div>
        <div style={{ flex: 1 }} />
        <button className="gp-btn gp-focus" onClick={onAddSource}
          style={{
            display: "inline-flex", alignItems: "center", gap: 7, background: T.brand, color: "#fff",
            fontWeight: 600, fontSize: 13, padding: "9px 14px", borderRadius: radius.pill,
          }}>
          <Plus size={14} /> Add source
        </button>
      </div>

      {filtered.length === 0 ? (
        <div style={{ border: `1px dashed ${T.line}`, borderRadius: radius.lg, padding: 40, textAlign: "center", color: T.faint }}>
          <FileText size={26} style={{ marginBottom: 10 }} />
          <div style={{ fontSize: 13.5 }}>No documents match "{filter}" for this role.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
          {filtered.map((doc) => (
            <DocCard key={doc.id} doc={doc} onOpen={() => setActiveId(doc.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
```

## `src/components/Metric.jsx`

```jsx
import { useTheme } from "../ThemeContext.jsx";

export default function Metric({ label, value, color }) {
  const { T, radius } = useTheme();
  return (
    <div style={{ flex: 1, minWidth: 130, border: `1px solid ${T.line}`, borderRadius: radius.lg, padding: "16px 18px", background: T.panel, boxShadow: T.shadowSm }}>
      <div style={{ fontSize: 26, fontWeight: 700, color: color || T.ink, letterSpacing: -0.5, fontVariantNumeric: "tabular-nums" }}>{value}</div>
      <div style={{ fontSize: 12, color: T.sub, marginTop: 3 }}>{label}</div>
    </div>
  );
}
```

## `src/components/SearchBar.jsx`

```jsx
import { Search, ArrowRight } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { LIMITS } from "../lib/validate.js";

export default function SearchBar({ query, setQuery, onRun, roleColor, big }) {
  const { T, radius } = useTheme();
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.pill,
      padding: big ? "6px 6px 6px 20px" : "4px 4px 4px 14px",
      boxShadow: T.shadowSm,
    }}>
      <Search size={big ? 19 : 16} color={T.faint} style={{ flexShrink: 0 }} aria-hidden="true" />
      <input className="gp-focus" value={query} type="search" aria-label="Ask a technical question"
        maxLength={LIMITS.query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onRun()}
        placeholder="Ask a technical question..."
        style={{
          flex: 1, minWidth: 0, fontFamily: T.sans, fontSize: big ? 17 : 14.5,
          padding: big ? "10px 0" : "8px 0", border: "none", outline: "none",
          color: T.ink, background: "transparent",
        }} />
      <button className="gp-btn gp-focus" onClick={onRun}
        style={{
          background: roleColor, color: "#fff", fontWeight: 600, fontSize: big ? 14.5 : 13,
          padding: big ? "12px 20px" : "9px 16px", borderRadius: radius.pill,
          display: "flex", alignItems: "center", gap: 6, flexShrink: 0,
        }}>
        Ask <ArrowRight size={big ? 15 : 13} />
      </button>
    </div>
  );
}
```

## `src/components/SearchSkeleton.jsx`

```jsx
import { Loader2 } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function SearchSkeleton({ compact }) {
  const { T, radius } = useTheme();
  const bar = (w) => (
    <div style={{ height: 12, width: w, borderRadius: 6, background: T.panelSunken }} />
  );
  return (
    <div role="status" aria-live="polite" style={{
      border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel,
      padding: compact ? "18px" : "20px", boxShadow: T.shadowSm,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: T.brand }}>
        <Loader2 size={15} className="gp-spin" />
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>Searching the workspace…</span>
      </div>
      <div className="gp-shimmer" style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {bar("94%")}{bar("88%")}{bar("62%")}
      </div>
    </div>
  );
}
```

## `src/components/Sidebar.jsx`

```jsx
import { useEffect } from "react";
import { Search, Upload, LayoutDashboard, Zap, Sun, Moon, FileText, BookOpen, X } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";

function SectionLabel({ children }) {
  const { T } = useTheme();
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, color: T.faint, textTransform: "uppercase",
      letterSpacing: 0.6, padding: "0 12px", marginBottom: 6,
    }}>{children}</div>
  );
}

function NavRow({ active, onClick, Icon, label, badge, activeColor }) {
  const { T, radius, motion } = useTheme();
  return (
    <button className="gp-btn gp-focus" onClick={onClick} aria-current={active ? "page" : undefined}
      style={{
        display: "flex", alignItems: "center", gap: 10, width: "100%",
        padding: "8px 12px", borderRadius: radius.md, marginBottom: 2,
        background: active ? (activeColor ? `${activeColor}1F` : T.panelSunken) : "transparent",
        color: active ? (activeColor || T.brand) : T.ink2,
        fontWeight: active ? 600 : 500, fontSize: 13.5,
        transition: `background ${motion.fast}, color ${motion.fast}`,
        textAlign: "left",
      }}>
      <Icon size={16} strokeWidth={2.25} aria-hidden="true" />
      <span style={{ flex: 1 }}>{label}</span>
      {badge > 0 && (
        <span aria-label={`${badge} flagged`} style={{
          fontFamily: "inherit", fontSize: 11, fontWeight: 700, color: "#fff", background: T.amber,
          borderRadius: 99, minWidth: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 5px",
        }}>{badge}</span>
      )}
    </button>
  );
}

export default function Sidebar({ role, setRole, tab, setTab, flaggedCount, visibleCount, variant = "static", open = true, onClose }) {
  const { T, radius, mode, toggle } = useTheme();
  const isDrawer = variant === "drawer";

  // Escape closes the drawer
  useEffect(() => {
    if (!isDrawer || !open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDrawer, open, onClose]);

  if (isDrawer && !open) return null;

  const pick = (fn) => (...args) => { fn(...args); if (isDrawer) onClose?.(); };
  const pickRole = pick(setRole);
  const pickTab = pick(setTab);

  const panel = (
    <nav aria-label="Main navigation" style={{
      width: 252, flexShrink: 0, height: "100%", display: "flex", flexDirection: "column",
      background: isDrawer ? T.panel : T.sidebar,
      backdropFilter: isDrawer ? undefined : "blur(24px) saturate(1.6)",
      WebkitBackdropFilter: isDrawer ? undefined : "blur(24px) saturate(1.6)",
      borderRight: `1px solid ${T.line}`, padding: "16px 10px",
      boxShadow: isDrawer ? T.shadowLg : undefined,
    }}>
      {/* brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 10px 18px" }}>
        <div style={{
          width: 30, height: 30, borderRadius: radius.sm, background: T.brand,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 2px 8px ${T.brand}55`,
        }}>
          <Zap size={16} color="#fff" fill="#fff" aria-hidden="true" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: -0.2, color: T.ink, lineHeight: 1.1 }}>GridPilot AI</div>
          <div style={{ fontSize: 10.5, color: T.faint, fontFamily: T.mono }}>source-cited assistant</div>
        </div>
        {isDrawer && (
          <button className="gp-btn gp-focus" onClick={onClose} aria-label="Close navigation"
            style={{
              width: 28, height: 28, borderRadius: radius.pill, background: T.panelSunken,
              display: "flex", alignItems: "center", justifyContent: "center", color: T.ink2, flexShrink: 0,
            }}>
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* role switcher */}
      <SectionLabel>View as</SectionLabel>
      <div role="group" aria-label="Select role" style={{ marginBottom: 18 }}>
        {Object.entries(ROLES).map(([k, r]) => (
          <NavRow key={k} active={role === k} onClick={() => pickRole(k)} Icon={r.Icon} label={r.short} activeColor={r.color} />
        ))}
      </div>

      {/* nav */}
      <SectionLabel>Workspace</SectionLabel>
      <div>
        <NavRow active={tab === "search"} onClick={() => pickTab("search")} Icon={Search} label="Search" />
        <NavRow active={tab === "library"} onClick={() => pickTab("library")} Icon={BookOpen} label="Library" />
        <NavRow active={tab === "upload"} onClick={() => pickTab("upload")} Icon={Upload} label="Add source" />
        <NavRow active={tab === "admin"} onClick={() => pickTab("admin")} Icon={LayoutDashboard} label="Admin" badge={flaggedCount} />
      </div>

      <div style={{ flex: 1 }} />

      {/* footer */}
      <div style={{ borderTop: `1px solid ${T.lineSoft}`, paddingTop: 10, marginTop: 8 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px 8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: T.faint }}>
            <FileText size={12} aria-hidden="true" /> <span style={{ fontFamily: T.mono }}>{visibleCount}</span> docs visible
          </div>
          <button className="gp-btn gp-focus" onClick={toggle}
            aria-label={mode === "dark" ? "Switch to light appearance" : "Switch to dark appearance"}
            style={{
              width: 26, height: 26, borderRadius: radius.pill, background: T.panelSunken,
              display: "flex", alignItems: "center", justifyContent: "center", color: T.ink2,
            }}>
            {mode === "dark" ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </nav>
  );

  if (!isDrawer) return panel;

  return (
    <div role="dialog" aria-modal="true" aria-label="Navigation menu"
      style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex" }}>
      <div style={{ position: "relative", zIndex: 61, height: "100%" }}>{panel}</div>
      <div onClick={onClose} aria-hidden="true"
        style={{ position: "absolute", inset: 0, background: T.scrim, zIndex: 60 }} />
    </div>
  );
}
```

## `src/components/SourcePane.jsx`

```jsx
import { useRef, useEffect } from "react";
import { FileText, X } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function SourcePane({ doc, activeIndex, onClose }) {
  const { T, radius } = useTheme();
  const hitRef = useRef(null);
  useEffect(() => {
    if (hitRef.current) hitRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [doc, activeIndex]);
  if (!doc) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        height: "100%", color: T.faint, gap: 10, padding: 24, textAlign: "center" }}>
        <FileText size={28} strokeWidth={1.5} />
        <div style={{ fontSize: 13.5, fontWeight: 600, color: T.sub }}>Source viewer</div>
        <div style={{ fontSize: 12.5, maxWidth: 240, lineHeight: 1.5 }}>Run a search, then open a citation to trace the answer back to the exact passage it came from.</div>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 16px", borderBottom: `1px solid ${T.line}`, background: T.panelAlt }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: T.mono, fontSize: 11.5, color: T.brand, fontWeight: 700 }}>{doc.sourceId}</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.title}</div>
          {doc.entityScope && (
            <div style={{ fontSize: 10.5, color: T.faint, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.entityScope}</div>
          )}
        </div>
        <button className="gp-btn gp-focus gp-hover" onClick={onClose} aria-label="Close source viewer"
          style={{ background: T.panelSunken, color: T.sub, width: 26, height: 26, borderRadius: radius.pill, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="gp-scroll" style={{ overflowY: "auto", padding: 14, flex: 1 }}>
        {doc.passages.map((p, i) => {
          const hit = i === activeIndex;
          return (
            <div key={i} ref={hit ? hitRef : null} className={hit ? "gp-passage-hit" : ""}
              style={{
                border: `1px solid ${hit ? T.brand + "55" : "transparent"}`,
                background: hit ? T.panelAlt : "transparent",
                padding: "12px 14px", marginBottom: 10, borderRadius: radius.md,
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.faint }}>{p.ref}</span>
                {hit && <span style={{ fontSize: 10, fontWeight: 700, color: T.brand, textTransform: "uppercase", letterSpacing: .5 }}>· cited</span>}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 4 }}>{p.title}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.6, color: T.ink }}>{p.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

## `src/components/Styles.jsx`

```jsx
import { useTheme } from "../ThemeContext.jsx";

export default function Styles() {
  const { T } = useTheme();
  return (
    <style>{`
      * { box-sizing: border-box; }
      .gp-root ::selection { background: rgba(10,132,255,.28); }
      .gp-btn { cursor: pointer; border: none; font-family: ${T.sans}; background: transparent;
        transition: background 160ms ease, box-shadow 160ms ease, transform 90ms ease, color 160ms ease, opacity 160ms ease; }
      .gp-btn:active { transform: scale(0.97); }
      .gp-btn:disabled { cursor: default; }
      .gp-focus:focus-visible { outline: none; box-shadow: ${T.focusRing}; }
      .gp-input { transition: box-shadow 160ms ease, border-color 160ms ease; }
      .gp-input:focus { outline: none; border-color: ${T.brand}; box-shadow: ${T.focusRing}; }
      .gp-card { animation: gpRise 260ms cubic-bezier(.2,.8,.2,1) 1; }
      @keyframes gpRise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      .gp-passage-hit { animation: gpPulse 1.1s ease-out 1; }
      @keyframes gpPulse { 0% { background: ${T.brand}22; } 100% { background: transparent; } }
      @keyframes gpSpin { to { transform: rotate(360deg); } }
      .gp-spin { animation: gpSpin 0.9s linear infinite; }
      @keyframes gpShimmer { 0% { opacity: .5; } 50% { opacity: 1; } 100% { opacity: .5; } }
      .gp-shimmer { animation: gpShimmer 1.3s ease-in-out infinite; }
      .gp-scroll::-webkit-scrollbar { width: 9px; height: 9px; }
      .gp-scroll::-webkit-scrollbar-thumb { background: ${T.faint}55; border-radius: 6px; border: 2px solid transparent; background-clip: padding-box; }
      .gp-scroll::-webkit-scrollbar-track { background: transparent; }
      .gp-hover:hover { background: ${T.panelSunken}; }
      @media (prefers-reduced-motion: reduce) {
        .gp-passage-hit, .gp-card, .gp-spin, .gp-shimmer { animation: none; }
        .gp-btn, .gp-input { transition: none; }
      }
    `}</style>
  );
}
```

## `src/components/UploadView.jsx`

```jsx
import { useState } from "react";
import { Upload, CheckCircle2, Plus, AlertCircle } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";
import { validateUpload, LIMITS } from "../lib/validate.js";

export default function UploadView({ role, onAdd }) {
  const { T, radius } = useTheme();
  const [title, setTitle] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [roles, setRoles] = useState([role]);
  const [ref, setRef] = useState("");
  const [text, setText] = useState("");
  const [flash, setFlash] = useState(null);
  const [errors, setErrors] = useState({});
  const toggle = (r) => setRoles((rs) => rs.includes(r) ? rs.filter((x) => x !== r) : [...rs, r]);
  const filled = title.trim() && sourceId.trim() && text.trim() && roles.length;

  const submit = () => {
    const v = validateUpload({ title, sourceId, ref, text, roles });
    setErrors(v.errors);
    if (!v.ok) return;
    const doc = {
      id: "up-" + Date.now(), sourceId: v.cleaned.sourceId, title: v.cleaned.title,
      category: "Uploaded", roles,
      passages: [{ ref: v.cleaned.ref || "p.1", title: v.cleaned.title, text: v.cleaned.text }],
    };
    onAdd(doc);
    setFlash(doc.sourceId);
    setTitle(""); setSourceId(""); setRef(""); setText(""); setRoles([role]); setErrors({});
    setTimeout(() => setFlash(null), 4000);
  };

  const errText = (key) => errors[key] && (
    <div role="alert" style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 5, fontSize: 12, color: T.red }}>
      <AlertCircle size={12} aria-hidden="true" /> {errors[key]}
    </div>
  );

  const field = (label, key, node) => (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={key ? `up-${key}` : undefined}
        style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: T.ink2, marginBottom: 7 }}>{label}</label>
      {node}
      {key && errText(key)}
    </div>
  );

  const inputStyle = (bad) => ({
    width: "100%", fontFamily: T.sans, fontSize: 14, padding: "11px 13px",
    border: `1px solid ${bad ? T.red : T.line}`, borderRadius: radius.md, color: T.ink, background: T.panel,
  });

  return (
    <div className="gp-card" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
        <div style={{ width: 30, height: 30, borderRadius: radius.pill, background: T.brand + "1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Upload size={15} color={T.brand} aria-hidden="true" />
        </div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: -.2, color: T.ink }}>Add a source document</h2>
      </div>
      <p style={{ margin: "6px 0 20px", fontSize: 13.5, color: T.sub, lineHeight: 1.55 }}>
        Simulated ingestion. The document is added to the in-memory index and becomes searchable immediately, no re-indexing wait.
      </p>
      {flash && (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 9, background: T.greenBg, border: `1px solid ${T.green}55`,
          borderRadius: radius.md, padding: "12px 14px", marginBottom: 16, color: T.green, fontSize: 13.5, fontWeight: 600 }}>
          <CheckCircle2 size={16} aria-hidden="true" /> {flash} indexed and searchable now.
        </div>
      )}
      <div style={{ background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.lg, padding: 20, boxShadow: T.shadowSm }}>
        {field("Document title", "title",
          <input id="up-title" className="gp-input gp-focus" style={inputStyle(errors.title)} value={title}
            maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Capacitor Bank Commissioning Procedure" />)}
        {field("Source ID", "sourceId",
          <input id="up-sourceId" className="gp-input gp-focus" style={{ ...inputStyle(errors.sourceId), fontFamily: T.mono }} value={sourceId}
            maxLength={LIMITS.sourceId} onChange={(e) => setSourceId(e.target.value)}
            placeholder="e.g. OP-CAP-09" />)}
        {field("Passage reference (optional)", "ref",
          <input id="up-ref" className="gp-input gp-focus" style={{ ...inputStyle(false), fontFamily: T.mono }} value={ref}
            maxLength={LIMITS.ref} onChange={(e) => setRef(e.target.value)}
            placeholder="e.g. Section 3, p.2" />)}
        {field("Visible to roles", "roles", (
          <div role="group" aria-label="Visible to roles" style={{ display: "flex", gap: 8 }}>
            {Object.entries(ROLES).map(([k, r]) => {
              const on = roles.includes(k);
              return (
                <button key={k} className="gp-btn gp-focus" onClick={() => toggle(k)} aria-pressed={on}
                  style={{ flex: 1, padding: "10px 8px", borderRadius: radius.md, fontSize: 13, fontWeight: 600,
                    border: `1px solid ${on ? r.color : T.line}`, background: on ? r.color : T.panel, color: on ? "#fff" : T.sub,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <r.Icon size={14} aria-hidden="true" /> {r.short}
                </button>
              );
            })}
          </div>
        ))}
        {field("Passage text", "text",
          <textarea id="up-text" className="gp-input gp-focus"
            style={{ ...inputStyle(errors.text), minHeight: 120, resize: "vertical", lineHeight: 1.55 }} value={text}
            maxLength={LIMITS.passage} onChange={(e) => setText(e.target.value)}
            placeholder="Paste the source passage the assistant should be able to cite..." />)}
        <button className="gp-btn gp-focus" onClick={submit} disabled={!filled}
          style={{ width: "100%", padding: "13px", borderRadius: radius.md, fontSize: 14.5, fontWeight: 700,
            background: filled ? T.brand : T.panelSunken, color: filled ? "#fff" : T.faint,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: filled ? "pointer" : "default" }}>
          <Plus size={16} aria-hidden="true" /> Add to index
        </button>
      </div>
    </div>
  );
}
```

