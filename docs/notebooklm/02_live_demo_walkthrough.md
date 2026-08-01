# Part 2 — Live Application Demo (Responsible AI)

**Live URL:** https://gridpilot-ai-fb150.web.app

Verified serving: HTTP 200, `index.html` 653 bytes, `/assets/index-DSmmitnK.js` 222,021 bytes, ~0.43s response. HTTPS with an auto-provisioned certificate.

Click through every feature in this order. Narrate what each demonstrates.

---

## 1. First load — Search view, Protection Engineer role

Landing state: persistent sidebar on the left with the brand, the three-role switcher under "VIEW AS", and workspace navigation (Search, Library, Add source, Admin). The main pane shows the search bar with suggested example queries. The sidebar footer shows a document count and the light/dark toggle.

Point out: the sidebar is translucent with a blurred backdrop over the content behind it.

## 2. A high-confidence search

Query: **`PRC-005 maintenance interval for protection relays`**

Narrate what happens:
1. A "searching the workspace" skeleton animates briefly — deliberate, not a loading bug
2. Two-pane result: the answer on the left, the exact cited source passage on the right
3. The answer begins **"According to PRC-005-6 (Protection System Maintenance Program), ..."** — attribution is structural, not decorative
4. A confidence gauge shows a high-confidence band
5. The right pane highlights the matched passage with its reference marker, e.g. `Table 1-1, p.10`

**Responsible AI point to state here:** the answer text is the source text. The system does not paraphrase or generate. It cannot invent a claim that is not in a document.

## 3. Other seeded queries

- `black start cranking path energization sequence` → OP-BS-014
- `transformer energization inrush checklist` → CHK-XFMR-07
- `protective grounds application order` → OP-GND-05

## 4. Honest decline — the key Responsible AI demonstration

Query something the corpus cannot answer, for example: **`what is the tariff rate for residential solar export`**

The system returns a **Decline card** rather than an answer. Narrate: below 25% confidence, the assistant states it has no usable source instead of assembling something plausible from weak matches. This is the behavior that matters most in a compliance context, where a confident wrong answer is worse than an admission of ignorance.

Also worth showing: a **low-confidence** result (25–59%) renders with an amber band — the answer appears but is explicitly marked as weakly supported.

## 5. Feedback

Thumbs up / thumbs down on any answer. Feeds the admin metrics.

## 6. Library

Open **Library**. Card grid of every document visible to the current role, with category badges and section counts. Filter by title, ID, or category. Click any card to open the full document reader showing **all** sections, not just the cited passage — so a user can verify context around a citation.

## 7. Role switching — the visibility model

Switch to **Compliance Analyst**. The library contents change, and the accent color shifts to purple.

Switch to **Field Crew**. Two things happen at once:
1. The library drops to four operational documents — no PRC-005, no CIP standards
2. **Field mode engages automatically**: single column, large tap targets, orange accent throughout

Narrate: this is single-column by design for gloved-hand tablet use in the field. And the document scoping is a product decision — a crew running a switching order does not need an engineering maintenance standard.

**State the limitation honestly:** this role filter runs client-side. All ten documents ship in the JavaScript bundle. It is a product-design boundary, not a security boundary — a real deployment would enforce this server-side behind authentication.

## 8. Add source

Open **Add source**. Fill in title, source ID, reference, passage text, and role visibility checkboxes. Submit, then immediately search for a term from the new document — it is searchable right away, with no re-indexing wait.

Also demonstrate validation: submit with an empty title, or a source ID with illegal characters, or passage text under 20 characters. Each produces a specific inline error from `validate.js`.

## 9. Admin dashboard

Open **Admin**. Shows total searches, flagged/low-confidence count, average confidence, decline rate, and helpful votes — plus a table of every low-confidence or unanswered query with the role that asked it.

Narrate: this closes the loop. A content owner can see exactly what the library is failing to answer and add the missing document.

## 10. Appearance toggle

Toggle light/dark from the sidebar footer. Full token set for both appearances. Defaults to the OS preference on load.

## 11. Responsive behavior

Narrow the browser window. The sidebar collapses to a drawer behind a menu button at ≤980px; layouts stack at ≤700px. Breakpoints are in `src/hooks/useMediaQuery.js`.

---

## Responsible AI summary to state on camera

Three constraints were designed in, not added afterward:

1. **Every answer carries its source.** `synthesize()` prefixes the document ID and title to the retrieved text. There is no code path that produces an uncited answer.
2. **The system declines rather than guesses.** Below 25% confidence it returns a decline card. Confidence is capped at 97% — a keyword matcher never claims certainty.
3. **Declines are logged, not hidden.** Every unanswered and low-confidence query is surfaced to the admin view, so gaps become visible work rather than silent failures.
