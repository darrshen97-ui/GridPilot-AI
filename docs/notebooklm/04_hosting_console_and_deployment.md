# Part 4 — Hosting Console, Deployment Configuration, and How the Host Runs the Code

The assignment specifies the AWS App Runner console. This project deploys to **Firebase Hosting on Google Cloud**, so this section covers the Firebase Hosting console. The function is equivalent: the cloud console showing the deployed service, its configuration, its release history, and its usage metrics.

## Why this host rather than a container runtime

State this explicitly on camera, because it is an architecture decision and not a shortcut.

GridPilot AI has **no server process**. Three runtime dependencies, no backend, no database. `vite build` emits static HTML, CSS, and JavaScript. App Runner is designed to run a containerized service that listens on a port — it bills for provisioned container memory *even while idle*. Pointing it at this application would mean paying for an always-on container whose only job is to hand back files that require no server at all.

A CDN-backed static host is the correct target for this artifact: files are served from edge locations, TLS is provisioned automatically, and there is no compute to idle.

Secondary consideration: the Firebase Spark plan is no-cost and **requires no payment method**, whereas AWS Free Tier requires a credit card on file.

## What the console shows

| Field | Value |
|---|---|
| Project display name | GridPilot-AI |
| Project ID | gridpilot-ai-fb150 |
| Project number | 890668668374 |
| Plan | Spark — No-cost ($0/month) |
| Status | Deployed |
| Deploy timestamp | Jul 31, 2026 3:11 PM |
| Deployed by | firebase-adminsdk-fbsvc@gridpilot-ai-fb150.iam.gserviceaccount.com |
| Default URL | https://gridpilot-ai-fb150.web.app |
| Mirror URL | https://gridpilot-ai-fb150.firebaseapp.com |
| Site ID | gridpilot-ai-fb150 |

Walk through, in the console: **Hosting → Dashboard** (release history, "Deployed" card, deploying identity), the **Domains** panel (both default URLs, custom domain option), **Preview channels**, and the **Usage** tab.

Note the "Deployed by" line names the **service account**, not a personal account — visible proof that the deploy came from the automated pipeline rather than a manual upload from a laptop.

## Deployment configuration — `firebase.json`

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{ "source": "**", "destination": "/index.html" }],
    "headers": [
      {
        "source": "/assets/**",
        "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
      },
      {
        "source": "/index.html",
        "headers": [{ "key": "Cache-Control", "value": "no-cache" }]
      }
    ]
  }
}
```

Four things to explain:

1. **`"public": "dist"`** — the build output directory is what gets uploaded. Source files are never served.
2. **`ignore`** — excludes the config file itself, dotfiles, and `node_modules` from upload.
3. **`rewrites`** — any path that does not match a real file returns `index.html`, so the React app boots and handles the route rather than the host returning a 404.
4. **`headers` — the important pair.** Asset filenames are content-hashed by Vite (`index-DSmmitnK.js`), so their contents can never change under a given name. They are safe to cache for a year as `immutable`, meaning repeat visitors re-download nothing. But `index.html` is `no-cache`, because it is the file that *points at* the hashed assets. If it were cached, a redeploy would leave browsers loading stale asset names. **The hash makes assets cacheable forever; the un-cached entry point is what makes deploys take effect immediately.**

`.firebaserc` simply names the target project:

```json
{ "projects": { "default": "gridpilot-ai-fb150" } }
```

## How the host builds and serves the code

An important distinction to make on camera: **the host does not build anything.**

With a container service like App Runner, you point it at a repository and it runs your build inside its own pipeline. Here the responsibility is split:

- **GitHub Actions builds.** `npm ci` then `npm run build` on an `ubuntu-latest` runner with Node 22, producing `dist/`.
- **Firebase Hosting only stores and serves.** It receives the already-built `dist/` folder, versions it as a **release**, and distributes it to CDN edge locations.

Consequences worth stating:
- Build failures surface in GitHub Actions, not in the hosting console — that is where build logs live.
- Every deploy is an immutable, versioned release, so rollback is selecting a previous release rather than rebuilding.
- The host serves files. There is no runtime to crash, no process to restart, no scaling configuration to tune.

## The build output

```
vite v6.4.3 building for production...
1613 modules transformed.
dist/index.html                   0.65 kB │ gzip:  0.42 kB
dist/assets/index-BmvS7E7T.css    0.21 kB │ gzip:  0.17 kB
dist/assets/index-DSmmitnK.js   222.02 kB │ gzip: 68.86 kB
✓ built in 2.07s
```

Vite bundles 1,613 modules — React, React DOM, lucide-react, and all application source — into a single hashed JavaScript file, tree-shaking unused code along the way. Three files total.

**Verification against the live URL:**

```
$ curl -s -o /dev/null -w "%{http_code} %{time_total}s" https://gridpilot-ai-fb150.web.app
200  0.43s

index.html                    653 bytes    HTTP 200
/assets/index-DSmmitnK.js  222,021 bytes    HTTP 200
```

The asset hash and byte count served in production match the local build exactly — proof that what is live is precisely what the build produced, with no drift between environments.

## Cost and free-tier position

The **Usage** tab reports real figures for this site:

| | Allowance | Actual (from console) |
|---|---|---|
| Storage | 10 GB | **68.21 KB current** — 0.0007% of the allowance |
| Data transfer | 360 MB/day | **1.15 MB downloads, 7-day total** |
| Custom domain + SSL | Included | — |
| Payment method | **Not required** | — |

Note the console's storage figure (68.21 KB) is well below the 222 KB raw bundle size, because the host stores and serves assets compressed — the same reason the build reports 68.86 KB gzipped.

The Usage tab also carries a standing disclaimer worth reading aloud if it is on screen: *"These metrics are estimates (updated every 24 hours) and are not an accurate reflection of your bill."*

360 MB/day divided by ~70 KB is roughly **5,100 first-time visits per day** before hitting the transfer limit — and that is the pessimistic figure, assuming every visitor arrives with an empty cache. Because hashed assets carry a one-year immutable cache header, returning visitors re-download almost nothing.

There is no idle charge and no always-on compute. Beyond the free tier, overage would be $0.15/GB transfer and $0.026/GB storage — reaching even $1/month would require roughly 100,000 page loads.

## Security posture

- **Spark plan requires no payment method**, so there is no billing exposure at all — a stronger position than a low spend alert on a card-backed account.
- **Two-Step Verification** is enabled on the Google account owning the project.
- **The deploy credential is a scoped service account**, not an account-owner credential, stored as an encrypted GitHub repository secret, maskable in logs, and revocable from the console without affecting the account.
- **HTTPS is automatic** with a host-provisioned certificate; there is no manual certificate management.
- **Known limitation, stated honestly:** role-based document visibility is enforced client-side. All ten documents ship in the JavaScript bundle. It is a product-design boundary, not an access-control boundary. A production deployment would add authentication with server-side role enforcement before any real utility document was loaded.

## Production gaps — what a real deployment would add

Documented in the README and worth closing the video on:

- A managed vector database and embedding service, with hybrid vector + keyword retrieval
- A hosted or self-hosted LLM for cited answer synthesis, with a guardrail against uncited claims
- A real document ingestion and re-indexing pipeline (SharePoint / OSIsoft PI connectors, PDF and Word parsing)
- Enterprise authentication (Okta SSO) with server-side role mapping
- NERC CIP-appropriate hosting, encryption, and audit logging, with an air-gapped on-premises option
- PostgreSQL and Redis in place of in-memory React state
