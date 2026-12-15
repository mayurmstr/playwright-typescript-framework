# CI/CD

The pipeline is defined in `.github/workflows/playwright.yml`.

## Triggers

| Event               | When                                                                      |
| ------------------- | ------------------------------------------------------------------------- |
| `push`              | to `main`                                                                 |
| `pull_request`      | targeting `main`                                                          |
| `schedule`          | nightly at 02:00 UTC — catches changes in the third-party apps under test |
| `workflow_dispatch` | manual run from the Actions tab                                           |

In-progress runs for the same pull request are cancelled when a new commit is pushed.

## Jobs

```mermaid
flowchart LR
    Q["quality<br/>typecheck · lint · format"]
    T1["test 1/4"]
    T2["test 2/4"]
    T3["test 3/4"]
    T4["test 4/4"]
    V["visual<br/>(Playwright container)"]
    R["report<br/>merge blobs → HTML"]
    P["deploy-report<br/>GitHub Pages (main only)"]

    Q --> T1 & T2 & T3 & T4 & V
    T1 & T2 & T3 & T4 & V --> R --> P
```

### 1. `quality`

Installs dependencies with the npm cache and runs `typecheck`, `lint` and `format:check`.
Tests do not start unless this gate passes.

### 2. `test` (sharded)

A matrix of four shards (`shardIndex: [1, 2, 3, 4]`, `shardTotal: [4]`), each running:

```bash
npx playwright test \
  --project=chromium --project=logged-out \
  --project=firefox --project=webkit \
  --project=mobile-chrome --project=mobile-safari \
  --project=api \
  --shard=<index>/4
```

- **Browser cache** — `~/.cache/ms-playwright` is cached with a key that includes the
  installed `@playwright/test` version. On a hit only OS dependencies are installed
  (`playwright install-deps`); on a miss browsers are downloaded with `--with-deps`.
- **Auth** — the `setup` project is a dependency, so it runs in every shard that needs it.
- **Outputs** — each shard uploads its `blob-report/` (for merging) and `reports/junit.xml`.
- `fail-fast: false` so one failing shard does not hide results from the others.

### 3. `visual`

Runs the `visual` project inside `mcr.microsoft.com/playwright:v1.66.0-noble` — the same image
used to generate the committed `*-linux.png` baselines — so fonts and rendering are
identical. Its blob report is named `report-visual.zip` and merged with the shards.

### 4. `report`

Runs even when tests fail (`!cancelled()`), because the report is most useful then.

1. Downloads every `blob-report-*` artifact into one folder (`merge-multiple: true`).
2. Runs `npx playwright merge-reports --reporter html ./all-blob-reports`.
3. Uploads the merged `playwright-report` as a build artifact (kept 14 days).
4. On `main`, also uploads it as the GitHub Pages artifact.

### 5. `deploy-report`

On `main` only (push, schedule or manual), deploys the merged HTML report to GitHub Pages
with `actions/deploy-pages`. This job alone gets `pages: write` and `id-token: write`; the rest
of the workflow runs with `contents: read`.

## One-time repository setup

1. **Settings → Pages → Build and deployment → Source:** select **GitHub Actions**.
2. The report is then published at
   `https://<owner>.github.io/playwright-typescript-framework/`.
3. Optional: protect `main` and require the `Lint & typecheck` and shard checks.

## Reproducing CI locally

```bash
CI=true npx playwright test --shard=1/4      # one shard with CI reporters and retries
npx playwright merge-reports --reporter html ./blob-report
```

Or use the Docker image to match the CI operating system exactly — see the README.

## Keeping versions aligned

`@playwright/test` is pinned to an exact version in `package.json`. When upgrading it, update
the image tag in **both** the `Dockerfile` and the `visual` job, then regenerate the Linux
visual baselines (see [writing tests](writing-tests.md#visual-tests)). Dependabot proposes
updates for npm packages and GitHub Actions weekly.
