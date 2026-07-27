# GridPilot AI — Manual Testing Checklist

Covers every interactive element in the app as of the Apple-style redesign
(sidebar shell, light/dark theme, animated search states). Organized by
area so it can be run top-to-bottom or assigned by section. Check off each
item after verifying the **Expected result**, not just that nothing crashed.

Tester: _______________  Date: _______________  Build/commit: _______________

---

## 1. Sidebar & navigation

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 1.1 | Brand mark | Load the app | "GridPilot AI" logo + "source-cited assistant" caption visible top-left | ☐ |
| 1.2 | Role row — Protection | Click **Protection** in "View as" | Row highlights in Protection blue; search/result/query clear | ☐ |
| 1.3 | Role row — Compliance | Click **Compliance** | Row highlights in Compliance purple; doc count changes to 3 | ☐ |
| 1.4 | Role row — Field Crew | Click **Field Crew** | Row highlights in Field orange; doc count changes to 4; Search tab switches to field layout | ☐ |
| 1.5 | Nav — Search | Click **Search** | Content pane shows search view for the current role | ☐ |
| 1.6 | Nav — Add source | Click **Add source** | Content pane shows the upload form | ☐ |
| 1.7 | Nav — Admin | Click **Admin** | Content pane shows the dashboard | ☐ |
| 1.8 | Admin badge | Run at least one query that scores under 60% confidence, return to sidebar | Orange numeric badge appears on the **Admin** row matching the flagged-query count | ☐ |
| 1.9 | Doc count footer | Switch roles | "N docs visible" updates to match the role's visible document count (Protection 5 / Compliance 3 / Field Crew 4) | ☐ |
| 1.10 | Appearance toggle | Click the sun/moon button bottom-right of sidebar | Entire app switches between light and dark theme instantly, icon flips (moon ↔ sun) | ☐ |
| 1.11 | Appearance persistence within session | Toggle dark, switch tabs/roles | Dark mode stays applied across all tabs and roles until toggled back | ☐ |
| 1.12 | Content header | Switch tabs | Page title ("Search" / "Add source" / "Admin") and "Viewing as [Role]" label update correctly, role name colored to match role's accent | ☐ |

## 2. Search — desktop roles (Protection / Compliance)

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 2.1 | Empty state | Open Search with no query run yet | Pill search bar + "Try asking" with 4 example prompts; right pane shows "Source viewer" placeholder | ☐ |
| 2.2 | Example prompt click | Click any "Try asking" suggestion | Query fills the search bar and runs automatically | ☐ |
| 2.3 | Manual query + button | Type a question, click **Ask** | Loading skeleton appears, then an answer card renders | ☐ |
| 2.4 | Manual query + Enter key | Type a question, press **Enter** | Same as clicking Ask — search runs | ☐ |
| 2.5 | Empty query guard | Click **Ask** with an empty search field | Nothing happens (no error, no empty result card) | ☐ |
| 2.6 | Loading state | Run any query | "Searching the workspace…" skeleton with spinner shows for roughly 0.9s before the result replaces it | ☐ |
| 2.7 | High-confidence answer | Search "PRC-005 maintenance interval for protection relays" as Protection | Green "HIGH CONFIDENCE" badge, confidence ≥60%, answer text cites PRC-005-6 | ☐ |
| 2.8 | Low-confidence answer | Search a partial/vague match (e.g. a single generic word) | Amber "LOW CONFIDENCE" badge (25–59%), amber banner below the card reading "Below the 60% threshold. Flagged to the admin dashboard for review." | ☐ |
| 2.9 | Decline / no match | Search something unrelated (e.g. "lunch menu") | Red "No source covers this" decline card, no citation shown, no confidence gauge | ☐ |
| 2.10 | Confidence gauge | Any successful search | 10-segment bar fills proportionally to the confidence %, numeric % shown alongside | ☐ |
| 2.11 | Re-search overwrite | Run a second, different query | Previous answer is replaced (not appended); source pane on the right resets to placeholder | ☐ |
| 2.12 | Role-scoped results | Compare the same query as Protection vs. Compliance | Answers/citations differ or decline differently based on which documents are visible to that role | ☐ |

## 3. Citations & source viewer (desktop)

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 3.1 | Citation chip | Get a successful answer, inspect the "SOURCE" row | Chip shows document Source ID + passage reference (e.g. "PRC-005-6 · Table 1-4(a), p.11") | ☐ |
| 3.2 | Open source | Click the citation chip | Right-hand pane loads the full document, cited passage highlighted with a "· CITED" tag and auto-scrolled into view | ☐ |
| 3.3 | Other passages visible | With source open | Non-cited passages of the same document are also listed (not just the cited one) | ☐ |
| 3.4 | Close source pane | Click the **×** in the source pane header | Pane returns to the "Source viewer" placeholder state | ☐ |
| 3.5 | Switch citation | Run a new query with a different citation, click its chip | Source pane updates to the new document/passage (doesn't get stuck on the old one) | ☐ |

## 4. Search — Field Crew mode

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 4.1 | Field banner | Switch to Field Crew role, open Search | Orange banner: "Field mode: large text, one column, tap to open source." | ☐ |
| 4.2 | Large search bar | Compare to desktop | Search input and Ask button are visibly larger (bigger font/padding) | ☐ |
| 4.3 | Example prompts | Empty state | Exactly 3 large tap-target suggestion cards shown (not 4) | ☐ |
| 4.4 | Single-column result | Run a query | Answer card renders full-width, single column, larger answer text than desktop | ☐ |
| 4.5 | Tap citation to expand | Click the citation chip | Source viewer expands **inline below** the answer card (not a side panel) | ☐ |
| 4.6 | Collapse source | Click **×** on the expanded source panel | Source panel collapses/hides again | ☐ |
| 4.7 | New search collapses source | With source expanded, run a new query | Expanded panel auto-collapses for the new result | ☐ |
| 4.8 | Loading state (compact) | Run a query | Compact skeleton renders (no oversized desktop skeleton) | ☐ |

## 5. Add source (upload)

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 5.1 | Field validation | Leave all fields empty | "Add to index" button is disabled/greyed out | ☐ |
| 5.2 | Required fields | Fill title, Source ID, and passage text only (no role toggled off) | Button becomes enabled once at least one role is selected | ☐ |
| 5.3 | Role toggle default | Open the form | The role you're currently viewing as is pre-selected | ☐ |
| 5.4 | Role toggle multi-select | Click a second role pill | Both roles show selected (pill fills with that role's color); clicking again deselects | ☐ |
| 5.5 | All roles deselected | Deselect every role pill | Submit button disables even if other fields are filled | ☐ |
| 5.6 | Optional passage reference | Submit without filling "Passage reference" | Document is added using default ref "p.1" | ☐ |
| 5.7 | Submit success | Fill all required fields, click **Add to index** | Green confirmation banner "[Source ID] indexed and searchable now." appears | ☐ |
| 5.8 | Form reset after submit | After successful submit | All fields clear except the role toggle (resets to current viewing role) | ☐ |
| 5.9 | Confirmation auto-dismiss | Wait ~4 seconds after submit | Green confirmation banner disappears automatically | ☐ |
| 5.10 | New doc is searchable | Add a document with a distinctive title/keyword, go to Search, query that keyword | New document is returned as a citable result immediately (no reload needed) | ☐ |
| 5.11 | Role-scoped visibility of new doc | Upload a doc visible only to Compliance, then search as Protection | Document does **not** appear/match for a role it wasn't tagged for | ☐ |

## 6. Feedback (thumbs)

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 6.1 | Helpful vote | On any answer card, click **Helpful** | Button highlights green/selected | ☐ |
| 6.2 | Needs work vote | Click **Needs work** instead | Button highlights red/selected; Helpful deselects if it was previously selected | ☐ |
| 6.3 | Toggle off | Click an already-selected vote button again | Vote clears back to neutral (no selection) | ☐ |
| 6.4 | Vote reflected in Admin | Vote "Helpful" on one or more answers, open Admin | "Helpful votes" metric tile reflects the count | ☐ |
| 6.5 | Per-answer vote memory | Search A, vote Helpful, search B (new query), then somehow return to A's exact result | Votes are tracked per result ID, not globally (note: re-running the identical query creates a new result ID, so this is expected to NOT show a prior vote — confirm this is acceptable behavior, not a bug) | ☐ |

## 7. Admin dashboard

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 7.1 | Metrics — empty state | Open Admin with zero searches run this session | All metric tiles show "—" or 0 appropriately, no crash | ☐ |
| 7.2 | Total searches | Run N searches, open Admin | "Total searches" tile equals N | ☐ |
| 7.3 | Avg. confidence | Run several searches with varying confidence | "Avg. confidence" reflects the mean of all logged confidences | ☐ |
| 7.4 | Decline rate | Run at least one declined (no-match) search | "Decline rate" % increases accordingly | ☐ |
| 7.5 | Flagged/low-confidence count | Run a mix of high- and low-confidence searches | Tile count matches number of non-"ok" logged entries | ☐ |
| 7.6 | Flagged table — empty | No low-confidence/declined searches yet | Dashed empty-state box: "No flagged queries yet…" | ☐ |
| 7.7 | Flagged table — populated | After at least one low-confidence or declined search | Table row shows query text, role (color-coded), confidence % (or "—" for unanswered), and a "Low conf." or "Unanswered" tag | ☐ |
| 7.8 | Flagged table ordering | Run multiple flagged queries in sequence | Most recent flagged query appears at the **top** of the table | ☐ |
| 7.9 | Cross-role logging | Run flagged queries as different roles | Table correctly shows/color-codes the role each query was run under | ☐ |

## 8. Appearance (light/dark) regression pass

Repeat with the toggle set to **dark**, confirm no unreadable text or broken contrast:

| # | Item | ☐ |
|---|---|---|
| 8.1 | Sidebar (brand, role rows, nav, footer, toggle icon) | ☐ |
| 8.2 | Search bar, example prompts, Ask button | ☐ |
| 8.3 | Answer card (all 3 confidence bands: high/low/decline) | ☐ |
| 8.4 | Source viewer pane (both desktop side-panel and field inline) | ☐ |
| 8.5 | Upload form (inputs, role pills, textarea, submit states) | ☐ |
| 8.6 | Admin dashboard (metric tiles, flagged table, empty state) | ☐ |
| 8.7 | Loading skeleton | ☐ |

## 9. Mobile / narrow-viewport layout

> **Known gap, confirmed by direct testing at 390×844 (iPhone-sized viewport):** the app currently has **no responsive breakpoints**. The 252px sidebar is fixed-width and never collapses, and the desktop search view's two-column grid (answer + source pane) does not stack into one column. At phone width this produces overlapping header text, a search input with the "Ask" button pushed off-screen/covered, and cramped example-prompt cards with wrapped, hard-to-read text. This is not yet a "test to confirm it works" section — it's a known-broken area to size and prioritize.

| # | Item | Steps | Expected today | Needed for launch |
|---|---|---|---|---|
| 9.1 | Sidebar at ≤430px width | Resize/emulate a phone viewport | Sidebar stays full fixed width, squeezing content pane to near-unusable width | Sidebar should collapse to an icon rail, a bottom tab bar, or a slide-over drawer |
| 9.2 | Search bar at phone width | Same | Ask button is visually crowded/overlapped by the content header on some roles (observed in Field mode) | Search bar and button must remain fully visible and tappable |
| 9.3 | Two-pane desktop search at phone width | Search as Protection/Compliance on a phone viewport | Both the answer card and source pane compress into unreadably narrow columns | Should stack vertically: answer above, source pane below (or accessed via a modal/sheet) |
| 9.4 | Field mode at phone width | Search as Field Crew on a phone viewport | Cards and banner text wrap awkwardly in the constrained column | Field mode is the closest to mobile-ready already — verify padding/margins once the sidebar issue (9.1) is fixed |
| 9.5 | Touch target sizing | Any phone-width view | Not yet verified | Buttons/pills should meet a ~44×44pt minimum tap target once layout is fixed |
| 9.6 | Landscape phone / small tablet (~700–900px) | Resize to tablet width | Not yet verified — likely a partial break given the fixed sidebar + grid | Define a breakpoint where the two-column search either stays or stacks |

## 10. Cross-cutting & accessibility

| # | Item | Steps | Expected result | ☐ |
|---|---|---|---|---|
| 10.1 | Keyboard focus rings | Tab through sidebar nav, search bar, buttons | Visible focus ring (blue glow) on every focusable element, no element silently unfocusable | ☐ |
| 10.2 | Keyboard-only search | Tab to search input, type, press Enter (no mouse) | Search runs identically to a mouse click | ☐ |
| 10.3 | Reduced motion | Enable "prefers-reduced-motion" at the OS/browser level, reload | Card rise-in, pulse highlight, and shimmer animations are disabled/skipped | ☐ |
| 10.4 | Console errors | Open dev tools console, exercise every tab/role/action in this checklist | Zero uncaught errors or React warnings | ☐ |
| 10.5 | Production build | `npm run build` then `npm run preview` | App behaves identically to `npm run dev`; no missing assets | ☐ |
| 10.6 | Role switch mid-flow | Open a source pane, then switch roles from the sidebar | Search state, open source pane, and query field all reset cleanly (no stale data from the previous role) | ☐ |
| 10.7 | Rapid double-submit | Click **Ask** or **Add to index** twice quickly | No duplicate log entries / duplicate documents from a double click | ☐ |

---

### Sign-off

- [ ] All sections above completed
- [ ] Section 9 (mobile) issues filed as follow-up work, not blocking this pass
- Notes / bugs found: _______________________________________________
