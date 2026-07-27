# GridPilot AI — Testing Report

Companion to `docs/testing-checklist.md`. This report records an actual
execution of that checklist against the running app, the bugs found and
fixed, and the security and accessibility work completed in the same pass.
All verification was done against the live dev server with an automated
browser (Chromium via Playwright) at three viewports — 390×844 (phone),
768×1024 (tablet), 1440×900 (desktop) — plus manual review of screenshots
at each step.

## 1. Features tested

| Area | Result |
|---|---|
| Sidebar navigation (all 4 tabs), role switching (3 roles) | Pass |
| Desktop two-pane search: query → loading skeleton → cited answer → source pane opens to highlighted passage | Pass |
| Field-mode single-column search with inline expandable source | Pass |
| Library: role-scoped card grid, filter box, full-document reader, back navigation | Pass |
| Upload form: validation, role toggles, success flash, immediate searchability | Pass |
| Thumbs feedback (select, switch, toggle off) and Admin "Helpful votes" metric | Pass |
| Admin dashboard: metric tiles, flagged-query table, empty states | Pass |
| Light/dark appearance toggle + persistence across reload | Pass |
| High-confidence, low-confidence, and declined (no-source) answer paths | Pass |
| Production build (`npm run build`) | Pass |

Automated run summary: **18 checks, 17 passed, 1 test-script error (not an
app bug)** — the script asserted an old section title ("Relay maintenance
intervals") that had been deliberately renamed when the document set was
expanded; the screenshot from that step shows the feature (stacked source
pane with highlighted citation) working correctly. Zero JavaScript console
errors across all runs.

## 2. Bugs found and fixed

### 2.1 Mobile/responsive layout was fundamentally broken (checklist §9)

**Found:** at phone widths the 252px sidebar never collapsed, squeezing
content into an unusable sliver; header text overlapped the search bar;
the desktop search's two-column grid compressed both columns to
unreadable widths. Confirmed by direct testing at 390×844 before any fix.

**Fixed:**
- Added a `useMediaQuery` hook with two shared breakpoints: **≤980px**
  (drawer mode) and **≤700px** (compact/stacked mode).
- **≤980px:** the sidebar becomes a slide-over drawer behind a hamburger
  button, with a dimmed scrim, Escape-to-close, close-on-navigate, and a
  dedicated close button. `role="dialog" aria-modal="true"` applied.
- **≤700px:** the two-pane search stacks into one column — answer first,
  source viewer rendered below it when a citation is opened. Header and
  content padding tighten, and the role label shortens.
- Verified: no horizontal overflow at 390px or 768px (measured
  `scrollWidth - innerWidth` ≤ 0 in-browser, including with the source
  pane open).

### 2.2 Reduced-motion support had a gap

**Found:** the `prefers-reduced-motion` CSS block disabled the card, pulse,
and spinner animations but not the loading skeleton's shimmer.

**Fixed:** shimmer added to the reduced-motion block, and button/input
transitions are also disabled under reduced motion.

### 2.3 Upload form accepted malformed input silently

**Found:** any non-empty strings enabled submission — a `<script>` tag was
accepted as a Source ID, a 1-character passage was accepted as a citable
source, and there were no length limits on any field.

**Fixed:** see Security (below). Invalid fields now show inline error
messages with a red border, and the field keeps focus context.

## 3. Security measures implemented

Full detail in `docs/security-checklist.md`. Summary:

- **Input validation module** (`src/lib/validate.js`): shared length
  limits, control-character stripping, and a conservative allowed-character
  pattern for Source IDs. Enforced in the upload form (with visible
  per-field errors), the search bar (`maxLength` + clamping in the query
  handler), and the library filter. Unit-tested with 15 assertions
  (all passing) covering trimming, control-char stripping, ID pattern
  edge cases, and oversize clamping.
- **XSS review:** no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or
  `document.write` anywhere in `src/` (verified by grep). All user and
  document text renders through React's JSX interpolation, which
  HTML-escapes by default. Verified end-to-end in-browser: a document
  titled `<img src=x onerror=alert(1)>` and a `<script>` Source ID payload
  render as inert literal text; no dialog fires.
- **Safe localStorage:** the only stored value is the appearance mode.
  Reads are wrapped in try/catch (private-browsing safe) and validated
  against an allowlist (`"light" | "dark"`) so a tampered value falls back
  to the OS preference. Writes are try/catch-wrapped and non-essential.
- **Secrets scan:** no API keys, tokens, or credentials in the repository
  (grep-verified; the only matches are the word "tokens" in retrieval
  code and "password" inside quoted NERC standard text).

**Threat-model honesty:** this is a fully client-side prototype with no
backend, no authentication, and no network calls. The role switcher is a
UI convenience, not an access control — all documents ship in the bundle
and are readable by anyone with the page open. The validation and XSS
hygiene above protect the UI from malformed/hostile *input*, but true
document confidentiality, authentication, and audit logging require the
server-side architecture described in the README's production-gaps
section. The security checklist documents this explicitly.

## 4. Accessibility features added and verified

- **Keyboard navigation:** verified by driving the app keyboard-only —
  tab order runs role switcher → workspace nav → theme toggle → search
  input in logical order, and Enter submits the search (verified
  end-to-end: typed query, pressed Enter, cited answer rendered).
  Escape closes the mobile drawer.
- **Visible focus rings:** every focusable control carries the
  `gp-focus` class (4px brand-colored ring on `:focus-visible`).
- **ARIA:**
  - `nav aria-label="Main navigation"`, `aria-current="page"` on the
    active tab, `role="group"` on the role switcher and role-visibility
    toggles.
  - Icon-only buttons all carry `aria-label` (hamburger, drawer close,
    source-viewer close, appearance toggle — which announces the mode it
    switches *to*).
  - `aria-pressed` on feedback thumbs and role-visibility toggles.
  - Confidence gauge is `role="meter"` with `aria-valuenow/min/max` and a
    spoken label; the bar graphic is `aria-hidden`.
  - Loading skeleton is `role="status" aria-live="polite"`; upload
    success flash is `role="status"`; validation errors are `role="alert"`.
  - Decorative icons are `aria-hidden="true"`; form fields use real
    `<label htmlFor>` associations.
- **Reduced motion:** all animations (card rise, pulse, spinner, shimmer)
  and micro-transitions disabled under `prefers-reduced-motion: reduce`.

## 5. Build verification

`npm run build` passes cleanly (Vite production build, ~1,600 modules
transformed, no warnings or errors). Verified after all changes in this
pass.

## 6. Known remaining limitations

- Touch-target sizes at phone width meet ~36–44px for primary controls
  but have not been formally audited against a 44×44pt minimum for every
  small chip (e.g. citation chips) — noted as follow-up.
- The simulated one-page app has no route-level deep linking; browser
  back/forward does not navigate tabs.
- Screen-reader testing was done via ARIA static analysis and DOM
  inspection, not a live NVDA/VoiceOver session.
