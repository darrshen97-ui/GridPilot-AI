# Part 1 — Use Case, Architecture, and File Organization

## The AI use case

GridPilot AI is a **retrieval-augmented knowledge assistant** for electric utility engineering teams: transmission and distribution protection engineers, NERC compliance analysts, and field switching crews.

**The problem.** A protection engineer needs the PRC-005 maintenance interval for a microprocessor relay. Today that means knowing which of dozens of standards documents contains it, opening the PDF, and scrolling to the right table. A field crew running a switching order needs an entirely different document set. A compliance analyst needs a third. The information exists but is unfindable under time pressure — and in a regulated environment, an unattributed answer is worse than no answer, because you must be able to point at the source.

**The AI pattern.** This is retrieval-augmented generation (RAG): rather than a model answering from memory, the system first *retrieves* a relevant source passage, then *grounds* the answer in that passage and cites it. In this prototype the retrieval stage is real and the generation stage is deliberately constrained — see below.

**Target users and the three role personas:**
- Protection Engineer (system color: blue)
- Compliance Analyst (purple)
- Field Crew (orange)

Each role sees a different subset of the document library, by design. A Field Crew view deliberately does *not* surface PRC-005 or the CIP cyber security standards, because a crew executing a switching order does not reference an engineering maintenance standard.

## Architecture overview

| Layer | Technology | Notes |
|---|---|---|
| UI framework | React 18 | Function components, hooks only, no class components |
| Build tool | Vite 6 | Dev server and production bundler |
| Icons | lucide-react | Only third-party UI dependency |
| Backend | **None** | No server process exists |
| Database | **None** | All state is in-memory React state |
| Retrieval | Custom, in `src/lib/retrieval.js` | Keyword scoring, runs in the browser |
| Hosting | Firebase Hosting (Google Cloud) | Static CDN + auto-provisioned TLS |
| CI/CD | GitHub Actions | Build and deploy on push to `main` |

There are exactly **three runtime dependencies**: `react`, `react-dom`, and `lucide-react`. Everything else in `package.json` is a build-time or lint-time dev dependency.

**This matters for the deployment discussion.** Because there is no server process, the production artifact is a folder of static files. That is the entire reason the deployment target is a CDN rather than a container runtime.

## File organization and why

```
GridPilot-AI/
├── index.html                  # Vite HTML entry, mounts #root
├── vite.config.js              # Build + dev server config
├── package.json                # Scripts and dependencies
├── firebase.json               # Hosting config: what to serve, cache policy
├── .firebaserc                 # Target cloud project ID
├── .github/workflows/deploy.yml# CI/CD pipeline
├── .gitignore                  # Excludes node_modules, dist, .env, SA keys
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Single state container + view router
    ├── index.css               # Global resets
    ├── ThemeContext.jsx        # Light/dark theme provider
    ├── theme.js                # Design tokens for both appearances
    ├── roles.js                # The three role personas
    ├── data/
    │   ├── seedDocs.js         # The 10-document mock corpus + role filter
    │   └── examples.js         # Suggested starter queries
    ├── lib/
    │   ├── retrieval.js        # The AI use case: tokenize, score, rank, ground
    │   └── validate.js         # Input hygiene for search and upload
    ├── hooks/
    │   └── useMediaQuery.js    # Responsive breakpoints
    └── components/             # 17 presentational components
```

**The organizing principle is a strict separation of concerns:**
- `lib/` holds pure logic with no React imports. `retrieval.js` and `validate.js` are plain functions — testable in isolation and independent of the UI.
- `data/` holds content, separate from the code that searches it.
- `components/` are presentational. They receive props and render; they do not own application state.
- `App.jsx` is the **single state container**. Every piece of mutable application state lives there and flows down as props.

This structure is the result of a migration: the project began as a single-file Claude Artifacts prototype and was refactored into this multi-file Vite project. The split was the point of the refactor.

## How the AI use case is actually implemented

All of this is in `src/lib/retrieval.js`. Walk through it in this order.

### 1. Tokenization

```js
export function tokenize(s) {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9\- ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && w.length > 1 && !STOP.has(w));
}
```

Lowercases the query, strips punctuation except hyphens (important — standard IDs like `PRC-005` and `TOP-001` contain them), splits on whitespace, and drops a stop-word list of about 60 common English words plus single characters.

### 2. Scoring a passage

```js
export function scorePassage(qTokens, passage, docTitle) { ... }
```

For each query token, against the concatenation of document title + passage title + passage text:
- **Exact word match** scores `1.0` and is pushed to the `matched` array
- **Substring match** scores `0.6` (catches partial and inflected forms)
- A match is additionally flagged **strong** if the token is ≥5 characters or contains a digit or hyphen — this is what makes `PRC-005` and `microprocessor` count for more than `relay`

Final: `raw = hits + strong * 0.75`. Distinctive technical terms are weighted above generic vocabulary.

### 3. Ranking

`retrieve()` scores **every passage of every document visible to the current role** and keeps the single highest scorer. Note the input is `visible`, not the full corpus — role filtering happens before retrieval, so a Field Crew query can never return a Compliance-only document.

### 4. Confidence normalization — the most subtle part

```js
const ceiling = q.length * 1.75;
let confidence = Math.round(Math.min(1, best.raw / ceiling) * 100);
confidence = Math.min(97, Math.round(confidence * 0.55 + Math.min(best.raw, 6) / 6 * 45));
```

The naive version — raw score over a perfect-match ceiling — produced a system that looked broken: a query hitting two strong distinctive terms scored around 30%, which reads as "don't trust this" even when the retrieved passage was exactly correct.

The second line reshapes the curve. It blends the normalized ratio (weighted 0.55) with an absolute-hits term that saturates at 6 hits (weighted 45), so a couple of solid technical matches already land in usable territory.

**The `Math.min(97, ...)` cap is deliberate and is a Responsible AI decision.** A keyword matcher should never claim 100% certainty.

### 5. Grounding the answer — the Responsible AI core

```js
export function synthesize(match) {
  const first = match.passage.text.split(/(?<=\.)\s+/).slice(0, 2).join(" ");
  return `According to ${match.doc.sourceId} (${match.doc.title}), ${first}`;
}
```

The answer is **the retrieved text itself**, prefixed with its attribution. Nothing is generated. This makes it structurally impossible for the system to invent a claim that is not in a source document — the failure mode that matters most in a regulated environment.

### 6. Confidence bands and honest decline

```js
export function band(conf, T) {
  if (conf >= 60) return { ...T.green, label: "High confidence" };
  if (conf >= 25) return { ...T.amber, label: "Low confidence" };
  return { ...T.red, label: "No usable match" };
}
```

In `App.jsx`, if confidence is below 25 the result is marked `declined` and a `DeclineCard` renders instead of an answer. **The assistant says it does not know rather than guessing.** The decline is logged to the admin view so a content owner can see what the library fails to answer.

## Key files, high level

- **`index.html`** — minimal shell with `<div id="root">` and a module script tag. Vite injects hashed asset references at build time.
- **`src/main.jsx`** — mounts React, wraps `<App />` in `<ThemeProvider>` and `<React.StrictMode>`.
- **`src/App.jsx`** — the state container. Holds eleven pieces of state: `role`, `tab`, `docs`, `query`, `result`, `loading`, `openDoc`, `log`, `feedback`, `navOpen`, plus a `pending` timer ref. Also holds `runQuery()`, which orchestrates validate → retrieve → decide decline → set loading → resolve after a delay.
- **`src/data/seedDocs.js`** — ten documents, each with metadata and an array of passages. Each passage has a `ref` (like `"Table 1-1, p.10"`), a title, and text. `visibleDocs(docs, role)` is a one-line role filter.
- **`src/lib/validate.js`** — length limits, control-character stripping, and a source-ID pattern. The file comments note that React's JSX interpolation HTML-escapes by default, so these rules are about data hygiene and abuse resistance rather than being the only XSS defense.
- **`src/components/`** — 17 components. Notable: `DesktopSearch` (two-pane answer + source), `FieldSearch` (single-column large-tap-target), `SourcePane` (highlights the cited passage), `ConfidenceGauge`, `DeclineCard`, `AdminView`, `Library`, `UploadView`.

## The document corpus

Ten seeded documents modeling a mid-size utility registered as both a Transmission Operator and a Balancing Authority:

| Source ID | Type |
|---|---|
| PRC-005-6 | NERC standard — protection system maintenance |
| CIP-007-6 | NERC standard — system security management |
| CIP-011-3 | NERC standard — information protection |
| TOP-001-5 | NERC standard — transmission operations |
| BAL-001-2 | NERC standard — real power balancing |
| SET-411L-TR12 | Relay setting sheet |
| OP-BS-014 | Black-start restoration procedure |
| OP-GND-05 | Protective grounds procedure |
| CHK-XFMR-07 | Transformer energization checklist |
| FORM-SO-3 | Switching order template |

The NERC documents are **original paraphrases** grounded in the real, publicly published NERC Reliability Standards — real requirement numbers and real intervals, such as the 6-year unmonitored and 12-year monitored microprocessor relay intervals from PRC-005-6 Table 1-1 — not verbatim reproductions of copyrighted standard text. The operational documents are realistic fictional examples.

## Design decisions worth narrating

- **Honest latency.** Search shows an animated skeleton for up to 900 ms instead of resolving instantly, because a synthesized answer appearing with zero delay reads as fake rather than fast.
- **Apple Human Interface Guidelines.** Persistent sidebar, the `-apple-system` font stack, system blue/purple/orange for the three personas, translucent blurred sidebar via `backdrop-filter`, continuous corner radii, and transitions rather than snapping.
- **Light and dark appearance** follow the OS preference on load, with a full token set for both — not an inverted background.
- **Field mode engages automatically** for the Field Crew role: single column, large tap targets, tinted in that role's accent color, for gloved-hand tablet use.
