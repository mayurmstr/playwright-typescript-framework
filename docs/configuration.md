# Configuration

## Environment variables

All runtime settings are read in one place, `src/config/env.ts`. It loads `.env` (if present)
with `dotenv`, validates `process.env` with a zod schema, and exports a typed, read-only
`config` object. Invalid values (for example a malformed URL) stop the run immediately with a
readable error.

Every variable has a public default, so `.env` is optional. To override locally:

```bash
cp .env.example .env
```

| Variable               | Default                                | Used for                                              |
| ---------------------- | -------------------------------------- | ----------------------------------------------------- |
| `BASE_URL`             | `https://www.saucedemo.com`            | UI `baseURL`                                          |
| `API_URL`              | `https://jsonplaceholder.typicode.com` | Posts API client                                      |
| `BOOKING_API_URL`      | `https://restful-booker.herokuapp.com` | Booking API client                                    |
| `STANDARD_USER`        | `standard_user`                        | Login and auth setup                                  |
| `LOCKED_OUT_USER`      | `locked_out_user`                      | Locked-out login test                                 |
| `USER_PASSWORD`        | `secret_sauce`                         | Password for the demo accounts                        |
| `BOOKING_API_USERNAME` | `admin`                                | Booking API token                                     |
| `BOOKING_API_PASSWORD` | `password123`                          | Booking API token                                     |
| `CI`                   | unset                                  | Switches reporters, retries, workers and `forbidOnly` |

The demo credentials are published by the sites themselves. For a real system, provide
secrets through CI secrets or a local `.env` (which is git-ignored) and remove the defaults.

Use the config in code rather than `process.env`:

```ts
import { config } from '@config';

await loginPage.login(config.users.standard.username, config.users.standard.password);
```

## Playwright configuration

`playwright.config.ts` highlights:

| Setting                               | Local             | CI     | Notes                                                |
| ------------------------------------- | ----------------- | ------ | ---------------------------------------------------- |
| `fullyParallel`                       | `true`            | `true` | Tests within a file run in parallel                  |
| `retries`                             | 0                 | 2      | Retries only in CI; flaky tests are reported as such |
| `workers`                             | auto              | 2      | Per shard on CI                                      |
| `forbidOnly`                          | `false`           | `true` | A stray `test.only` fails the CI run                 |
| `timeout`                             | 30 s              | 30 s   | Per test                                             |
| `expect.timeout`                      | 7.5 s             | 7.5 s  | Per web-first assertion                              |
| `actionTimeout` / `navigationTimeout` | 10 s / 20 s       | same   |                                                      |
| `testIdAttribute`                     | `data-test`       | same   | What `getByTestId` looks for                         |
| `trace` / `video`                     | retain on failure | same   |                                                      |
| `screenshot`                          | only on failure   | same   |                                                      |

### Projects

| Project         | Device                   | Runs                                               | Depends on |
| --------------- | ------------------------ | -------------------------------------------------- | ---------- |
| `setup`         | Desktop Chrome           | `tests/**/*.setup.ts`                              | —          |
| `chromium`      | Desktop Chrome           | `tests/ui`, `tests/a11y` (except logged-out specs) | `setup`    |
| `logged-out`    | Desktop Chrome           | `tests/**/*.logged-out.spec.ts`                    | —          |
| `firefox`       | Desktop Firefox          | `tests/ui`, `@smoke` only                          | `setup`    |
| `webkit`        | Desktop Safari           | `tests/ui`, `@smoke` only                          | `setup`    |
| `mobile-chrome` | Pixel 7                  | `tests/ui`, `@smoke` only                          | `setup`    |
| `mobile-safari` | iPhone 14                | `tests/ui`, `@smoke` only                          | `setup`    |
| `visual`        | Desktop Chrome, 1280×800 | `tests/visual`                                     | `setup`    |
| `api`           | none                     | `tests/api`                                        | —          |

Running a project automatically runs its dependencies first:
`npx playwright test --project=firefox` also runs `setup`.

### Authentication state

`tests/setup/auth.setup.ts` logs in and writes `playwright/.auth/standard-user.json`
(git-ignored). The demo store keeps its session in a client-side cookie that expires ten
minutes after login, so the state is re-created on every run rather than cached between runs.

### Reporters

| Environment | Reporters                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------- |
| Local       | `list`, `html` (`playwright-report/`), `junit` (`reports/junit.xml`), `allure-playwright` (`allure-results/`) |
| CI          | `blob` (`blob-report/`, merged later), `list`, `junit`, `github` (inline annotations)                         |

Allure is optional. `npm test` clears `allure-results/` first, then
`npm run report:allure` builds and opens the report. It requires a Java runtime (11+).

### Visual comparison

```ts
snapshotPathTemplate:
  '{testDir}/{testFileDir}/__screenshots__/{testFileName}/{arg}-{projectName}-{platform}{ext}',
```

Baselines are named per project and per platform (`inventory-page-visual-darwin.png`,
`inventory-page-visual-linux.png`). `maxDiffPixelRatio: 0.01` tolerates anti-aliasing noise;
animations are disabled and the caret is hidden for stable captures.

## TypeScript, linting and formatting

- `tsconfig.json` enables `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` and
  `noImplicitReturns`. `npm run typecheck` runs `tsc --noEmit`.
- `eslint.config.mjs` (flat config) uses `typescript-eslint` `strictTypeChecked` and
  `stylisticTypeChecked`, `eslint-plugin-playwright`'s recommended rules for specs, and
  `eslint-config-prettier` to avoid formatting conflicts. Notable rules: no floating promises,
  explicit return types, consistent type imports, and `expect-expect` aware of the page-object
  assertion helpers.
- Prettier owns formatting (`.prettierrc.json`).
