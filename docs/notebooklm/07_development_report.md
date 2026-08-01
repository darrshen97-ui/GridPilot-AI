# Development Report — How This Application Was Built

Background source for Part 1. Explains *why* the file organization looks the way it does: the project began as a single-file prototype and was refactored into the current multi-file structure. Use this for the "code architecture and file organization" portion of the narration.

---

GridPilot AI

Development Report — Assignment 2.3: Using AI Agents to Build Your App in an IDE

Darrshen P Balachanthiran  ·  AIML-515 AI Integration Capstone  ·  Indiana Wesleyan University  ·  July 26, 2026

1. IDE and AI Assistant

I used Claude Code, Anthropic's agentic coding CLI, as the AI-powered development environment for this assignment, working from a terminal-based development container rather than a graphical editor such as Cursor or VS Code with Copilot. I chose it because it was the same assistant family I had already used to build the Assignment 1.4 Claude Artifacts prototype, so it understood the existing single-file component without needing a fresh explanation of the product, and because it can directly create a multi-file project on disk, install dependencies, start a local dev server, and drive a headless browser to verify the running app end-to-end inside one session, rather than only suggesting code for me to run by hand.

2. Path Taken: Migrating the Claude Artifacts App

I took Path A. I gave Claude Code the completed GridPilotAI.jsx file from the Assignment 1.4 Claude Artifact and asked it to convert the single 776-line file into a properly structured, multi-file React project rather than rebuilding from the Workshop 1.3 documentation from scratch. This preserved every working feature validated in the Assignment 1.4 validation report (cited search, two-pane source viewer, role-based visibility, simulated upload, feedback, and the admin dashboard) while forcing a real separation of concerns: a design-token module, a roles module, a seeded-document data module, a pure retrieval/scoring library with no React dependency, and one component file per UI element.

3. Most Helpful AI Prompts

“Convert this single-file React app from Claude Artifacts into a proper React project with multiple files and components: [pasted GridPilotAI.jsx]” — this one prompt produced the entire target file structure (theme, roles, data, lib, components) and correctly identified which pieces of the 776-line file were pure logic versus presentational components, which was the main design decision of the migration.

“Please run this application locally for me and show me it's actually working, not just that it builds.” — this pushed the agent past npm install/npm run dev into actually driving a headless browser against localhost, running a real search, opening the cited source passage, and checking the admin dashboard, which caught a real bug (see Section 5) that a build check alone would have missed.

“Organize my project with proper folders and write a professional README.” — produced the docs/ and src/{components,lib,data}/ layout and a README with setup instructions, a project-structure tree, and an explicit production-deployment-gaps section grounded in the Phase 2 technical solution documentation, rather than a generic template.

4. Claude Artifacts vs. Local Development

The Artifact is faster to iterate on for pure UI and interaction design: one file, no build step, and a shareable link, which is why it was the right tool for validating the two-pane citation concept in Assignment 1.4. Local development traded that immediacy for a project that is actually inspectable and maintainable: eighteen focused components instead of one 776-line file, a retrieval library that can be unit-tested independently of React, hot-module reload during editing, and a real package.json that documents every dependency instead of an Artifact's implicit runtime. The Artifact also has a hard ceiling the local project does not: it cannot run npm scripts, cannot be version-controlled file-by-file, and cannot host the FastAPI backend, Pinecone index, or GPT-4o calls a production build of GridPilot AI would eventually need — the local project is the first step toward a codebase that could actually grow into that architecture.

5. Challenges Encountered and How AI Helped

The main challenge was verifying that the split into multiple files hadn't silently broken any cross-component wiring, for example the FieldSearch component receiving a docs prop it never used in the original file, or the retrieval library's confidence color bands depending on the theme constants after they moved to their own module. Rather than trusting that the file split compiled cleanly, I had the agent actually launch a headless browser against the running dev server, type a real query, click the resulting citation chip, and confirm the source pane opened to the correct highlighted passage. The first attempt at that verification silently failed to open the source pane because the click targeted the wrong element; naming the exact failing interaction to the agent (“the citation chip isn't opening the source pane”) was enough for it to correct the browser script and confirm the underlying component logic was actually fine, which is the kind of fast, specific-symptom debugging loop that would have taken much longer working through DevTools by hand.

6. Time Spent per Step

| Step | Estimated | Actual |
|---|---|---|
| IDE setup / environment verification | 15 min | 10 min |
| Scaffolding the Vite + React project structure | 20 min | 15 min |
| Splitting the single-file artifact into components/lib/data modules | 45 min | 35 min |
| Installing dependencies and running the dev server | 10 min | 5 min |
| Verifying the app in-browser (search, citations, roles, admin) | 15 min | 10 min |
| Writing the README and organizing folders | 15 min | 15 min |
| Writing this development report | 20 min | 20 min |
| Total | 2 hr 20 min | 1 hr 50 min |

Total time for the local migration was under two hours, consistent with the pattern from the Assignment 1.4 validation report where AI-assisted phases collapsed from an estimated day to roughly an hour: the technical decisions (which files to split, what the retrieval contract should look like) had already been made when the Artifact was originally built, so this session was mostly correction and verification of a working draft rather than design from a blank page.

