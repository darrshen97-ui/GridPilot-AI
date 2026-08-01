# Full-Stack Understanding — Request Lifecycle and Direct Answers

These are direct answers to the "Understanding the Full Stack" questions in the assignment brief. Use them to keep the narration technically precise.

---

## "Trace the journey of a user request from opening my URL to seeing a response"

### Stage 1 — DNS and TLS

The browser resolves `gridpilot-ai-fb150.web.app` to a Firebase Hosting CDN edge node — the nearest point of presence geographically. A TLS handshake completes against a certificate the host provisioned and renews automatically.

### Stage 2 — The HTML shell

The edge returns `index.html` — **653 bytes**, served with `Cache-Control: no-cache` per `firebase.json`. It contains almost nothing: a `<div id="root">` and a module script tag pointing at `/assets/index-DSmmitnK.js`.

The `no-cache` header matters. The browser revalidates this file every visit, which is what guarantees it always learns the current asset hashes after a redeploy.

### Stage 3 — The bundle

The browser requests `/assets/index-DSmmitnK.js` — **222,021 bytes**, ~69 KB over the wire gzipped. Served with `Cache-Control: public, max-age=31536000, immutable`. Because the filename contains a content hash, that file can never change under that name, so a returning visitor takes it from local cache with no network request at all.

### Stage 4 — React boots

`src/main.jsx` runs:

```jsx
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
```

`ThemeProvider` reads the OS light/dark preference and supplies the token set. `App` initializes its state: role defaults to `protection`, tab to `search`, `docs` to the ten seeded documents.

### Stage 5 — First paint

`App` computes `visible = visibleDocs(docs, role)` — the documents this role may see — and renders the sidebar plus the search view. **Total round trips: two.** One for HTML, one for the bundle. No API calls, no database connection, no authentication handshake.

### Stage 6 — A search request — and this is the key point

The user types a query and submits. **No network request occurs.** `runQuery()` executes entirely in the browser:

1. `cleanText()` and `clampLength()` from `validate.js` strip control characters and cap length at 300
2. `retrieve(q, visible)` tokenizes the query, scores every passage of every role-visible document, and keeps the best match
3. Confidence is normalized and capped at 97
4. If confidence is under 25, the result is flagged `declined`
5. `setLoading(true)`, then a `setTimeout` of up to 900 ms — the deliberate "honest latency" skeleton
6. On resolve: `setResult(res)` and the query is appended to the admin `log`
7. React re-renders the answer pane and the source pane

The round trip that would normally hit a server instead traverses a few function calls in `src/lib/retrieval.js`. Latency is single-digit milliseconds of actual compute; the perceptible delay is an intentional UI choice.

---

## "Do I have a backend? If so, how does the frontend communicate with it?"

**No.** There is no backend, no API, and no database.

Evidence:
- `package.json` lists three runtime dependencies: `react`, `react-dom`, `lucide-react`. No Express, no server framework, no HTTP client, no database driver.
- There are no `fetch()` calls to any API in the application code.
- `vite build` emits static files only. There is no server entry point to run.
- The deployment target is a CDN, which cannot execute server code.

**Where the "backend" logic lives:** entirely in the browser.

| Backend concern | Where it actually lives |
|---|---|
| Document store | `src/data/seedDocs.js` — a JavaScript array bundled into the JS |
| Search index | None. `retrieve()` scans all passages on every query |
| Query engine | `src/lib/retrieval.js`, running in the browser |
| Access control | `visibleDocs(docs, role)` — a client-side array filter |
| Session state | React `useState` in `App.jsx` |
| Persistence | **None.** Everything resets on page refresh |

This is a deliberate prototype architecture. The README states it plainly: retrieval is simulated with in-memory keyword scoring; there is no vector database and no LLM call.

**Consequences to state honestly:**
- Uploaded documents, feedback votes, and admin metrics vanish on refresh — nothing persists.
- Role filtering is not a security boundary. All ten documents are in the bundle; anyone can read them via developer tools regardless of the selected role.
- The whole corpus ships in the JavaScript. Ten documents is 222 KB; a few hundred would make the bundle unshippable. **The architecture, not the free tier, is the binding scalability constraint.**

---

## "What cloud services am I using and what does each one do?"

| Service | Role |
|---|---|
| **Firebase Hosting** (Google Cloud) | Serves the static build from CDN edge locations; provisions and renews TLS certificates; versions each deploy as an immutable release |
| **Google Cloud IAM** | Issues the scoped service account (`firebase-adminsdk-fbsvc@gridpilot-ai-fb150.iam.gserviceaccount.com`) that authorizes automated deploys |
| **GitHub** | Source control and the trigger surface — a push to `main` starts the pipeline |
| **GitHub Actions** | The build and deploy pipeline: checkout, Node 22, `npm ci`, `npm run build`, upload |
| **GitHub Encrypted Secrets** | Stores the service account credential so it never appears in source or logs |

Notably absent, because a static site needs none of them: no compute instances, no container registry, no load balancer, no database, no object storage bucket, no VPC, no auto-scaling group.

**Division of responsibility:** GitHub Actions builds; Firebase Hosting stores and serves. The host never compiles anything, which is why build logs live in GitHub Actions rather than the hosting console.

---

## "How does my application run in production?"

It does not "run" in the conventional sense. **There is no process executing on a server.**

In production the application is three files sitting on a CDN. Execution happens on the user's device: the browser downloads the bundle and runs React locally. Every user gets their own isolated instance in their own tab, with their own state.

This explains several properties at once:
- **Scaling is trivial** — serving one user or ten thousand is the same operation, because there is no shared compute to contend for
- **There is nothing to crash** — no runtime, no process to restart, no health checks
- **No cold starts** — nothing spins up
- **State is per-tab and ephemeral** — two users share nothing, and a refresh resets everything
- **Cost is transfer, not compute** — the reason the free tier is comfortable and no idle charge exists

---

## Deployment cycle, end to end

1. Developer commits and pushes to `main`
2. GitHub receives the push and matches the workflow trigger in `deploy.yml`
3. A fresh `ubuntu-latest` runner starts
4. `actions/checkout@v4` clones the repository at that commit
5. `actions/setup-node@v4` installs Node 22, restoring npm cache keyed on `package-lock.json`
6. `npm ci` installs exactly the locked dependency versions
7. `npm run build` runs `vite build` → `dist/`
8. `FirebaseExtended/action-hosting-deploy@v0` authenticates with the service account secret and uploads `dist/`
9. Firebase Hosting creates a new immutable release and propagates it to CDN edges
10. The live URL serves the new release; `index.html` is `no-cache`, so returning visitors pick it up immediately

**Roughly two minutes, commit to live.** A pull request runs the same pipeline but deploys to a temporary preview channel instead, and the action comments that URL on the PR.
