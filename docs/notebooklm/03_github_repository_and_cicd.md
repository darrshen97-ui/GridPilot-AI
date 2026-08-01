# Part 3 — GitHub Repository and the CI/CD Connection

**Repository:** https://github.com/darrshen97-ui/GridPilot-AI (public)
**Default branch:** `main`
**Owner:** darrshen97-ui

## Repository structure

Root contains the Vite project — `index.html`, `vite.config.js`, `package.json`, `package-lock.json`, and `src/`. Alongside those:

| Path | Purpose |
|---|---|
| `.github/workflows/deploy.yml` | The CI/CD pipeline |
| `firebase.json` | Hosting configuration |
| `.firebaserc` | Target cloud project |
| `.gitignore` | Excludes build artifacts and credentials |
| `docs/` | Development report, testing and security checklists, screenshots |
| `Start GridPilot.bat` / `.command` | Double-click local launchers for Windows and macOS |
| `README.md` | Full project documentation |

**Note what is *not* committed:** `node_modules/` and `dist/` are both gitignored. Dependencies are reconstructed in CI from `package-lock.json`; the built output is produced by CI, never committed. `.gitignore` also excludes `.env` files and `*-service-account*.json`, so a downloaded cloud credential cannot be committed by accident.

## Commit history and what each triggered

```
54c3d0f  Set Firebase project ID to gridpilot-ai-fb150
9782a03  Add Firebase Hosting config and deploy workflow
0bfbfa0  Add .gitignore for build artifacts and credential files
da6ac3b  Add files via upload
bbe638b  Add files via upload
8fb7ad2  Initial commit
```

The three application commits (`8fb7ad2`, `bbe638b`, `da6ac3b`) predate the deployment work — at that point there was no workflow, so nothing was triggered.

The three deployment commits were developed on a feature branch, `claude/aws-cli-setup-d89g0s`, and merged to `main` via **Pull Request #1** as a squash merge, producing commit `c0ec747`.

**That merge is what triggered the deployment.** In the Actions tab, the run to point at is:

> ✅ **Deploy GridPilot AI to Firebase Hosting (#1)** — `Deploy to Firebase Hosting #2: Commit c0ec747 pushed by darrshen97-ui` — branch `main`, completed in **1m 15s**

That is the live deployment. The Firebase Hosting console went from "Waiting for your first release" to "Deployed — Jul 31, 2026 3:11 PM" as a result.

Narrate the green run on `main`. It is the one that produced the live site.

## How GitHub connects to the host

This is the core of Part 3. The connection is a **GitHub Actions workflow authenticated by a service account credential stored as an encrypted repository secret**. There is no console-side "connect my repo" integration; the repository pushes to the host, not the other way around.

### The workflow, `.github/workflows/deploy.yml`

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read
  pull-requests: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Deploy to Firebase Hosting
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          projectId: gridpilot-ai-fb150
          channelId: ${{ github.event_name == 'push' && 'live' || '' }}
```

### Step by step

1. **Triggers** — any push to `main`, and any pull request against the repository.
2. **Runner** — a fresh `ubuntu-latest` VM per run. Nothing persists between runs.
3. **`actions/checkout@v4`** — clones the repository at the triggering commit.
4. **`actions/setup-node@v4`** — installs Node 22 and enables npm caching keyed on `package-lock.json`, so unchanged dependencies restore from cache instead of re-downloading.
5. **`npm ci`** — a clean install directly from the lockfile. Unlike `npm install`, it will not silently update versions, so CI builds exactly what was committed. This is why `node_modules/` does not need to be in the repo.
6. **`npm run build`** — runs `vite build`, producing `dist/`.
7. **`FirebaseExtended/action-hosting-deploy@v0`** — authenticates with the service account JSON from the repository secret and uploads `dist/` to the host.

### The channel expression

```yaml
channelId: ${{ github.event_name == 'push' && 'live' || '' }}
```

A push to `main` sets the channel to `live` — the public URL. A pull request leaves it empty, which makes the action create a **temporary preview channel** with its own URL and comment that link on the PR. Changes can be reviewed in a real browser before reaching the public site.

### Permissions — least privilege

```yaml
permissions:
  contents: read
  pull-requests: write
```

The workflow can read the code and comment a preview URL. It cannot push commits, modify branches, or alter repository settings.

### Credential handling

Deployment authenticates via a Google Cloud **service account**, supplied as the encrypted repository secret `FIREBASE_SERVICE_ACCOUNT`. Properties worth stating:

- Encrypted at rest, decrypted only during a workflow run
- Write-only in the UI — once saved it cannot be read back, only replaced
- Automatically masked in workflow logs
- Not exposed to workflows triggered from forked pull requests
- Never committed; `.gitignore` blocks service-account JSON patterns as a second line of defense

The credential is a scoped service account, not an account-owner credential, and can be revoked and regenerated from the cloud console at any time without affecting the account.

## A real problem encountered, and how it was diagnosed

Worth including — it demonstrates understanding rather than luck.

The first `git push` returned **403 Forbidden**. A second attempt through the GitHub API returned **`Resource not accessible by integration`**. Meanwhile every *read* operation — fetching `main`, querying the authenticated user — kept working normally.

Diagnosis path:
1. Checked the network proxy status: `recentRelayFailures: []`. No egress failures recorded, which ruled out connectivity and pointed at authorization.
2. Checked GitHub account settings. The Claude GitHub App appeared under **Authorized GitHub Apps**, but **Installed GitHub Apps** was empty, and the app page stated: *"has not been installed on any accounts you have access to."*

**The distinction:** authorization grants *user-level identity* access — which is exactly why reads succeeded. Repository *write* access requires a separate **installation** on the repository. Installing the app resolved both failures immediately.

The transferable lesson is that "403 with reads still working" is a signature that points at an authorization layer, not a network problem — and that OAuth authorization and app installation are two independent grants, not one.
