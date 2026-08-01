# GridPilot AI — Technical Walkthrough Video Outline

**This is the spine of the video. Follow these four parts in order. Target runtime 8–12 minutes.**

Everything stated below is verified against the actual repository and the live deployment. Do not invent architecture details; every claim in the other source documents is grounded in the code.

---

## Framing note the narration must include early

The assignment brief specifies AWS App Runner. This application deploys to **Firebase Hosting on Google Cloud** instead. This was a deliberate architectural decision, not a workaround, and the reason should be stated in Part 1:

> GridPilot AI is a pure static front end. There is no server process, no backend API, and no database. `vite build` emits HTML, CSS, and JavaScript. A container runtime like App Runner would bill for idle compute to serve files that need no server at all. A CDN-backed static host is the architecturally correct target.

Wherever the assignment says "App Runner console," this video shows the **Firebase Hosting console**. The function is identical: the cloud console showing the deployed service, its configuration, its release history, and its logs/metrics.

---

## Part 1 — IDE Code Walkthrough (3–4 minutes)

Source: `01_use_case_and_architecture.md`, `05_source_code_appendix.md`

Cover in this order:
1. **The AI use case** — what problem GridPilot solves and for whom (30–45s)
2. **Project structure** — the `src/` tree and why it is organized this way (45s)
3. **How the AI use case is implemented** — `src/lib/retrieval.js`, the tokenizer, the scoring function, the confidence normalization, and `synthesize()` (60–90s)
4. **Key files at a high level** — `main.jsx` entry, `App.jsx` state container, the component layer, `seedDocs.js` data layer, `validate.js` input hygiene (45s)
5. **Configuration files** — `vite.config.js`, `package.json`, `firebase.json`, `.github/workflows/deploy.yml` (30s)

Do not read code line by line. Explain what each part does and why it exists.

## Part 2 — Live Application Demo, Responsible AI (2–3 minutes)

Source: `02_live_demo_walkthrough.md`

Click through **every** feature at the live URL. The Responsible AI emphasis is the honest-decline behavior and the source-citation requirement — narrate those explicitly as design constraints, not accidents.

## Part 3 — GitHub Repository Tour (1–2 minutes)

Source: `03_github_repository_and_cicd.md`

Repository structure, recent commits and what each triggered, and how GitHub connects to the host.

## Part 4 — Hosting Console (2–3 minutes)

Source: `04_hosting_console_and_deployment.md`

The deployed service, deployment configuration, build and release settings, deployment history, and an explanation of how the host builds and serves the code.

---

## Key facts to state accurately

| Fact | Value |
|---|---|
| Live URL | https://gridpilot-ai-fb150.web.app |
| Mirror URL | https://gridpilot-ai-fb150.firebaseapp.com |
| Repository | https://github.com/darrshen97-ui/GridPilot-AI |
| Cloud project ID | gridpilot-ai-fb150 |
| Cloud project number | 890668668374 |
| Plan | Firebase Spark — no cost, no payment method required |
| Frontend | React 18, Vite 6, lucide-react |
| Backend | None |
| Database | None (in-memory React state) |
| Source lines | ~1,607 across `src/` |
| Production bundle | 222.02 KB JS (68.86 KB gzipped), 0.65 KB HTML, 0.21 KB CSS |
| Build time | ~2.07s, 1,613 modules transformed |
| Node version in CI | 22 |
| First deploy | July 31, 2026, 3:11 PM |
| Deploying identity | firebase-adminsdk-fbsvc@gridpilot-ai-fb150.iam.gserviceaccount.com |
