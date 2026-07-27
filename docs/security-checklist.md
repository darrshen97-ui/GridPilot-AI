# GridPilot AI — Security Checklist

Security posture of the GridPilot AI prototype as implemented. Read this
alongside the **threat model** section at the bottom — this is a
client-side demo application, and several protections that matter in
production are architecturally out of scope here, which this document
states plainly rather than papering over.

## 1. Security measures implemented

| # | Measure | Status | Where |
|---|---|---|---|
| 1.1 | No secrets in the repository (API keys, tokens, credentials) | ✅ Verified by grep | whole repo |
| 1.2 | No `dangerouslySetInnerHTML` / `innerHTML` / `eval` / `document.write` | ✅ Verified by grep | `src/**` |
| 1.3 | All text rendered via React JSX interpolation (auto-escaped) | ✅ | all components |
| 1.4 | XSS payloads verified inert end-to-end in a real browser | ✅ (`<script>` ID, `<img onerror>` title) | upload → search → render path |
| 1.5 | Input validation on every user-writable field | ✅ | `src/lib/validate.js` |
| 1.6 | localStorage reads wrapped + allowlist-validated | ✅ | `src/ThemeContext.jsx` |
| 1.7 | No network calls, no third-party scripts, no CDN includes | ✅ | app is fully bundled |
| 1.8 | Dependency surface kept minimal (react, react-dom, lucide-react) | ✅ | `package.json` |

## 2. Input validation rules

Centralized in `src/lib/validate.js` and enforced at both the form layer
(HTML `maxLength`, disabled submit) and the logic layer (validation on
submit, clamping in the query handler) so bypassing the DOM attribute
does not bypass the rule.

| Field | Rules |
|---|---|
| Search query | Max 300 chars; control characters stripped; trimmed; empty query is a no-op |
| Library filter | Max 120 chars; matched case-insensitively against title/ID/category only |
| Document title | Required; max 120 chars; control chars stripped |
| Source ID | Required; max 40 chars; must match `^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,39}$` (letters, numbers, space, dot, underscore, slash, dash; must start alphanumeric) — rejects markup and shell-ish characters outright |
| Passage reference | Optional; max 60 chars; defaults to "p.1" |
| Passage text | Required; 20–5,000 chars; control chars stripped except newline/tab |
| Role visibility | At least one role required |

Validation failures render as inline `role="alert"` messages tied to the
specific field, with a red border; the form never silently drops input.

The validation module has a unit-test script (15 assertions — trimming,
control-character stripping in single- and multi-line modes, Source ID
pattern accepts/rejects, length clamping, and each error path) — all
passing.

## 3. Data protection

- **What data exists:** the seeded demo documents (bundled into the app),
  documents a user adds via the upload form (held in React state,
  discarded on refresh), the session's query log and feedback votes
  (React state, discarded on refresh), and one persisted preference —
  appearance mode — in `localStorage`.
- **localStorage handling:** single key (`gridpilot.appearance`); reads
  are try/catch-wrapped (private browsing / blocked storage safe) and
  validated against an allowlist of exactly `"light"` or `"dark"` — any
  other value is ignored and falls back to the OS preference. No user
  content, queries, or document text is ever written to storage.
- **No transmission:** the app makes zero network requests after load.
  Nothing typed into the search bar or upload form leaves the browser.
- **Role-based visibility is cosmetic here:** filtering documents by role
  happens client-side over data already shipped in the bundle. It
  demonstrates the intended product behavior but is **not** a security
  boundary — see threat model.

## 4. Error handling coverage

| Path | Behavior |
|---|---|
| Empty search / whitespace-only query | Silently no-ops; no error state, no crash |
| Query with no matching source | Explicit decline card ("No source covers this") — the app never fabricates an answer; logged to Admin as "Unanswered" |
| Low-confidence match (25–59%) | Answer shown with amber warning banner and flagged to Admin for review |
| Invalid upload fields | Per-field inline errors; submit blocked until resolved |
| Storage unavailable (private browsing) | Theme persistence degrades gracefully; app fully functional |
| `matchMedia` unavailable (very old browsers) | Media-query hook returns a safe default instead of throwing |
| Rapid double-submit (search or upload) | Search: pending timer is cleared and replaced. Upload: state clears synchronously on success, so a second click fails the filled-check instead of duplicating |
| Interrupted search (role switch mid-flight) | Pending result timer cancelled; state reset cleanly; timer also cleaned up on unmount |

## 5. Threat model — honest scope statement

**This is a client-side prototype with no backend.** That has concrete
consequences that no amount of front-end hardening changes:

1. **No authentication or authorization exists.** The role switcher is a
   product demo device. Every "role-restricted" document is in the
   JavaScript bundle and readable by anyone who can open the page or view
   source. In production, document visibility must be enforced
   server-side per authenticated user (the design docs specify Okta SSO
   and per-tenant isolation).
2. **No server-side validation exists.** Everything in section 2 runs in
   the attacker's own browser and can be bypassed by anyone using
   DevTools. Client-side validation here protects the *UI experience*
   (and would protect against stored-XSS-style mistakes in future code),
   but a real deployment must re-validate every input at the API layer.
3. **No transport or at-rest encryption is applicable** — there is no
   transport and no persistence beyond one theme preference. The
   production architecture (TLS 1.3, AES-256 at rest, NERC CIP-appropriate
   hosting) is specified in the project's deployment documentation.
4. **Audit logging is simulated.** The Admin dashboard's query log lives
   in memory and vanishes on refresh. NERC CIP evidence-grade logging
   requires a real backend with tamper-resistant storage.
5. **What the front-end hardening *does* buy:** protection against
   malformed/hostile input breaking the UI, a verified-clean XSS posture
   should this codebase later be wired to a real backend (the rendering
   layer never trusts document content), no secret material to leak, and
   a minimal dependency surface.

## 6. Recommended next steps for production

- Move retrieval, document storage, and role enforcement behind an
  authenticated API; re-implement all section-2 validation server-side.
- Add a Content-Security-Policy header (no inline-script allowance
  needed — the app has no inline scripts) when the app is served from
  real infrastructure.
- Dependency scanning (`npm audit` currently reports advisories in dev
  tooling only — the runtime dependency surface is three packages) and
  lockfile pinning in CI.
- Real penetration testing once a backend exists; the meaningful attack
  surface (authn, authz, tenant isolation, document ingestion pipeline)
  does not exist yet in this prototype.
