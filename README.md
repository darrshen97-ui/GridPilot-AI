# GridPilot AI

A retrieval-augmented knowledge assistant prototype for electric utility engineering teams — transmission and distribution engineers, NERC compliance analysts, and field crews get instant, **source-cited** answers to technical questions instead of searching scattered PDF manuals and procedure binders.

This is a local React application migrated from a single-file Claude Artifacts prototype into a properly structured, multi-file Vite + React project (IWU AIML-515, Assignment 2.3), then redesigned around Apple's Human Interface Guidelines: a persistent sidebar shell, system-style typography and spacing, light/dark appearance that follows the OS, and restrained, purposeful motion.

> **Note:** This is a front-end prototype. Retrieval is simulated with in-memory keyword scoring over a seeded document set — there is no real vector database or LLM call. See [Production Deployment Gaps](#production-deployment-gaps) below for what a real deployment would add.

## The demo workspace

The seeded library is built for a mid-size utility registered with NERC as **both a Transmission Operator (TOP) and a Balancing Authority (BA)**, so the compliance-facing documents span both functions — PRC-005 (protection system maintenance), CIP-007 and CIP-011 (cyber security and information protection), TOP-001 (transmission operating authority), and BAL-001 (real power balancing / ACE performance).

**On document content:** the NERC standard documents are original paraphrases grounded in the real, publicly published NERC Reliability Standards — real requirement numbers, real maintenance intervals (e.g. the 6-year unmonitored / 12-year monitored microprocessor relay intervals from PRC-005-6 Table 1-1), and real program obligations — rather than verbatim reproductions of NERC's copyrighted standard text. The vendor and operational documents (relay setting sheet, switching procedures, checklists) are realistic fictional examples written in the style of real utility engineering documents; they are not sourced from any actual vendor manual.

**On role visibility:** documents are scoped by role deliberately, and the scoping is part of the product design rather than a limitation. A Field Crew view intentionally does *not* surface PRC-005 or the CIP standards — a crew running a switching order doesn't reference an engineering maintenance standard — while a Compliance Analyst sees the full standards set but not the relay setting sheet.

## Design

The interface follows Apple's design language rather than a generic dashboard template:

- **Persistent sidebar** (like Mail or Notes on macOS) houses the brand, role switcher, and workspace navigation, so the content pane is never interrupted by chrome.
- **System color and type**: the `-apple-system` font stack, San Francisco–style weight/size steps, and Apple's system blue/purple/orange for the three role personas.
- **Light and dark appearance** that follows the OS preference on load, with a one-tap toggle in the sidebar footer — full token set for both, not just an inverted background.
- **Vibrancy**: the sidebar uses a translucent, blurred background (`backdrop-filter`) over the content behind it, the same effect macOS uses for its own sidebars.
- **Continuous corner radii, soft elevation, and restrained motion** — cards use large rounded corners and soft shadows instead of hard borders, and state changes (search results, the appearance toggle, hover states) transition instead of snapping.
- **Honest latency**: search shows a brief animated "searching the workspace" skeleton instead of an instant swap, because a synthesized answer appearing with zero delay reads as fake, not fast.

## Features

- **Document library** — browse every document visible to your role as a card grid, filter by title/ID/category, and open any document in a full reader showing all of its sections, not just the cited passage.
- **Natural-language search** with source-cited answers and a confidence gauge (high / low / no match).
- **Two-pane desktop view** — answer on the left, the exact cited source passage highlighted on the right.
- **Field mode** — single-column, large-tap-target layout for gloved-hand use on a tablet, shown automatically for the Field Crew role, tinted in that role's accent color throughout.
- **Role-based document visibility** across three personas: Protection Engineer, Compliance Analyst, Field Crew.
- **Manual document upload** that is immediately searchable (simulated ingestion, no re-indexing wait).
- **Thumbs up / down feedback** on every answer.
- **Admin dashboard** tracking total searches, average confidence, decline rate, and every low-confidence or unanswered query for a content owner to review.
- **Honest decline** — if no source is confident enough, the assistant says so instead of inventing an answer.
- **Light/dark appearance toggle** that respects system preference by default.

## Tech stack

| Layer | Technology |
|---|---|
| UI framework | React 18 |
| Build tool / dev server | Vite |
| Icons | lucide-react |
| Retrieval | In-memory keyword scoring (`src/lib/retrieval.js`) — a stand-in for the hybrid vector + keyword pipeline described in the product's technical solution phase |

## Project structure

```
GridPilot-AI/
├── Start GridPilot.bat        # double-click launcher (Windows)
├── Start GridPilot.command    # double-click launcher (macOS / Linux)
├── index.html
├── vite.config.js
├── package.json
├── src/
│   ├── main.jsx              # React entry point, wraps App in ThemeProvider
│   ├── App.jsx                # top-level shell: sidebar + content pane, query state
│   ├── ThemeContext.jsx        # light/dark theme provider + useTheme() hook
│   ├── theme.js                # design tokens: light/dark palettes, radius, motion, type
│   ├── roles.js                 # role definitions (protection/compliance/field)
│   ├── index.css
│   ├── data/
│   │   ├── seedDocs.js          # seeded mock document set
│   │   └── examples.js          # example search prompts
│   ├── lib/
│   │   └── retrieval.js        # tokenize / score / retrieve / synthesize / band
│   └── components/
│       ├── Styles.jsx           # global CSS-in-JS (focus rings, motion, scrollbars)
│       ├── Sidebar.jsx          # persistent nav: brand, role switcher, workspace, appearance toggle
│       ├── Library.jsx          # document library grid + full-document reader
│       ├── SearchBar.jsx        # pill-shaped search field
│       ├── SearchSkeleton.jsx   # animated "searching" loading state
│       ├── DesktopSearch.jsx    # two-pane search + source viewer layout
│       ├── FieldSearch.jsx      # single-column field-mode layout
│       ├── AnswerCard.jsx
│       ├── DeclineCard.jsx
│       ├── ConfidenceGauge.jsx
│       ├── CitationChip.jsx
│       ├── SourcePane.jsx       # scrollable source document viewer
│       ├── FeedbackBar.jsx
│       ├── InstrumentReadout.jsx
│       ├── UploadView.jsx       # "Add source" tab
│       ├── AdminView.jsx        # admin dashboard tab
│       └── Metric.jsx
└── docs/
    ├── screenshots/
    └── Development_Report.docx
```

## Running locally

### Easiest: double-click to start

| Your computer | Double-click this file |
|---|---|
| Windows | **`Start GridPilot.bat`** |
| macOS / Linux | **`Start GridPilot.command`** |

The launcher checks that Node.js is installed, installs the app's components the first time only, starts the server, and **opens your browser automatically** — no URLs to find or commands to type. Leave the black terminal window open while you use the app; closing it stops the app.

If Node.js isn't installed yet, the launcher tells you and links to [nodejs.org](https://nodejs.org) (download the **LTS** version, accept the installer defaults, then double-click the launcher again).

> **macOS:** the first time, you may need to right-click the `.command` file → **Open** to get past Gatekeeper, or run `chmod +x "Start GridPilot.command"` once in Terminal.
>
> **Windows:** if a "Windows protected your PC" screen appears, click **More info → Run anyway** — that warning appears for any script file that arrived from the internet.

### Or from a terminal

Requires [Node.js](https://nodejs.org/) 18+ and npm.

```bash
npm install
npm start        # starts the server and opens your browser
# or: npm run dev   (same, without auto-opening the browser)
```

The dev server supports hot module reload — edits to any file in `src/` refresh the browser automatically.

To build a production bundle:

```bash
npm run build
npm run preview   # serve the built bundle locally to sanity-check it
```

## Try it

With the dev server running, try one of the seeded example questions (or use the role switcher first):

- "PRC-005 maintenance interval for protection relays"
- "black start cranking path energization sequence"
- "transformer energization inrush checklist"
- "protective grounds application order"

Open **Library** to browse the full document set for your current role and click any document to read it end to end. Switch to the **Field Crew** role in the sidebar to see the single-column, large-tap-target field layout — and note the library contents change with the role. Use **Add source** to add a new document and search for it immediately. Check **Admin** after a few searches to see confidence tracking and flagged queries. Toggle light/dark appearance from the small button in the sidebar footer.

## Production deployment gaps

This prototype simulates the backend entirely client-side. A production deployment, as described in the project's technical solution and deployment phases, would add:

- A managed vector database (e.g. Pinecone) and embedding service, plus hybrid vector + keyword retrieval
- A hosted or self-hosted LLM for cited answer synthesis, with a guardrail against uncited claims
- A real document ingestion and re-indexing pipeline (SharePoint / OSIsoft PI connectors, PDF/Word parsing)
- Enterprise authentication (Okta SSO) with role mapping
- NERC CIP-appropriate hosting, encryption, and audit logging, with an air-gapped on-premises option
- A persistent database (PostgreSQL) and cache (Redis) in place of in-memory React state

## Origin

Migrated from a single-file Claude Artifacts prototype: [GridPilot AI artifact](https://claude.ai/public/artifacts/49dd6a8d-6ba5-4a86-9be2-6f0b899c2043).
