# Playwright + TypeScript Test Automation Framework

[![Playwright Tests](https://github.com/mayurmstr/playwright-typescript-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/mayurmstr/playwright-typescript-framework/actions/workflows/playwright.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Playwright](https://img.shields.io/badge/Playwright-1.66-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

A production-style end-to-end and API test automation framework built with
[Playwright](https://playwright.dev) and TypeScript. It tests two public demo systems:

- **UI** — [Sauce Demo](https://www.saucedemo.com), a demo e-commerce store
- **API** — [JSONPlaceholder](https://jsonplaceholder.typicode.com) (read contracts) and
  [Restful Booker](https://restful-booker.herokuapp.com) (authenticated, persisted CRUD)

The goal is to show how a maintainable suite is put together, not just how to write a test:
layered page objects, typed fixtures, schema-validated API clients, data factories,
authenticated sessions reused across projects, cross-browser and mobile runs, visual and
accessibility checks, and a sharded CI pipeline that publishes a single merged report.

## Features

| Area              | What is implemented                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| Page Object Model | `BasePage` + one class per screen; reusable header, cart badge and side-menu components                    |
| Locators          | `getByRole`, `getByPlaceholder` and `getByTestId` (`testIdAttribute: 'data-test'`) — no XPath              |
| Fixtures          | `test.extend` with typed page-object, API-client and axe fixtures merged via `mergeTests`                  |
| Authentication    | `setup` project logs in once and saves `storageState`; dependent projects reuse it; a `logged-out` project |
| Test data         | Faker-based factory (checkout customer) and fluent builder (bookings); typed catalogue as the test oracle  |
| Configuration     | `dotenv` + a zod-validated, typed `config` module with public defaults; `.env.example`                     |
| API testing       | Typed `ApiClient` base class; every response validated against a strict zod schema                         |
| Visual testing    | `toHaveScreenshot` with masks; Chromium-only project; per-OS baselines generated in Docker for CI          |
| Accessibility     | `@axe-core/playwright` WCAG 2.1 A/AA scans, plus a best-practice scan with a documented allow-list         |
| Network control   | `page.route` to abort image requests and to rewrite a real server response                                 |
| State seeding     | Arrange cart state outside the UI, then verify it through the UI                                           |
| Cross-browser     | Chromium (full), Firefox, WebKit, Pixel 7 and iPhone 14 emulation (`@smoke`)                               |
| Reporting         | HTML, JUnit, list; optional Allure; trace, video and screenshot on failure                                 |
| CI/CD             | GitHub Actions: lint/typecheck gate, 4-way sharding, merged HTML report on GitHub Pages, nightly schedule  |
| Tooling           | TypeScript strict, ESLint (typescript-eslint strict + eslint-plugin-playwright), Prettier, Docker          |

## Architecture

```mermaid
flowchart TB
    subgraph Specs["tests/"]
        UI["ui/*.spec.ts"]
        API["api/*.spec.ts"]
        VIS["visual/*.spec.ts"]
        A11Y["a11y/*.spec.ts"]
        SETUP["setup/auth.setup.ts"]
    end

    subgraph Framework["src/"]
        FIX["fixtures<br/>test.extend + mergeTests"]
        PAGES["pages<br/>BasePage → screen objects"]
        COMP["components<br/>header · cart badge · side menu"]
        CLIENTS["api<br/>ApiClient → PostsApi · BookingApi"]
        SCHEMAS["api/schemas<br/>zod contracts"]
        DATA["data<br/>factories · builders · catalogue"]
        CFG["config<br/>dotenv + zod"]
    end

    UI & VIS & A11Y & SETUP --> FIX
    API --> FIX
    FIX --> PAGES --> COMP
    FIX --> CLIENTS --> SCHEMAS
    UI --> DATA
    API --> DATA
    PAGES & CLIENTS --> CFG

    SETUP -- "storageState" --> AUTH[("playwright/.auth")]
    AUTH -. reused by .-> UI

    PAGES -->|browser| SAUCE["saucedemo.com"]
    CLIENTS -->|HTTP| REST["jsonplaceholder · restful-booker"]
```

See [docs/architecture.md](docs/architecture.md) for the layering rules and the project graph.

## Quick start

Requirements: Node.js 20+ (22 recommended, see `.nvmrc`).

```bash
git clone https://github.com/mayurmstr/playwright-typescript-framework.git
cd playwright-typescript-framework
npm ci
npx playwright install --with-deps chromium firefox webkit

npm test                 # every project
npm run report           # open the HTML report
```

No `.env` is required: every setting has a public default. To override, copy
`.env.example` to `.env`. See [docs/configuration.md](docs/configuration.md).

## Commands

| Command                           | Description                                                         |
| --------------------------------- | ------------------------------------------------------------------- |
| `npm test`                        | Run every project (setup, browsers, mobile, visual, API)            |
| `npm run test:chromium`           | Full UI regression + accessibility on Chromium                      |
| `npm run test:smoke`              | Everything tagged `@smoke`, in every project                        |
| `npm run test:regression`         | Everything tagged `@regression`                                     |
| `npm run test:cross-browser`      | `@smoke` on Chromium, Firefox and WebKit                            |
| `npm run test:mobile`             | `@smoke` on Pixel 7 and iPhone 14 emulation                         |
| `npm run test:api`                | API tests only (no browser is launched)                             |
| `npm run test:visual`             | Visual comparison against committed baselines                       |
| `npm run test:visual:update`      | Regenerate visual baselines for the current OS                      |
| `npm run test:a11y`               | Accessibility scans                                                 |
| `npm run test:ui`                 | Playwright UI mode                                                  |
| `npm run test:debug`              | Step through a test with the Playwright Inspector                   |
| `npm run report`                  | Open the last HTML report                                           |
| `npm run report:allure`           | Build and open an Allure report from `allure-results/` (needs Java) |
| `npm run lint` / `lint:fix`       | ESLint                                                              |
| `npm run typecheck`               | `tsc --noEmit` in strict mode                                       |
| `npm run format` / `format:check` | Prettier                                                            |
| `npm run check`                   | Typecheck + lint + format check (what CI's quality gate runs)       |
| `npm run clean`                   | Remove all generated reports and results                            |

Tags can be combined with any project: `npx playwright test --project=firefox --grep @smoke`.

## Project layout

```text
.
├── .github/
│   ├── workflows/playwright.yml   # lint → sharded tests + visual → merged report → Pages
│   └── ISSUE_TEMPLATE/, pull_request_template.md, dependabot.yml
├── docs/                          # architecture, writing tests, configuration, CI/CD
├── src/
│   ├── api/                       # ApiClient base, PostsApi, BookingApi
│   │   └── schemas/               # zod schemas = API contracts
│   ├── components/                # HeaderComponent, CartBadgeComponent, SideMenuComponent
│   ├── config/env.ts              # dotenv + zod → typed `config`
│   ├── data/                      # products, users, factories/ (faker), builders
│   ├── fixtures/                  # page, API and axe fixtures → one merged `test`
│   ├── pages/                     # BasePage and one page object per screen
│   └── utils/                     # money maths, app-state seeding
├── tests/
│   ├── setup/auth.setup.ts        # logs in once, saves storageState
│   ├── ui/                        # functional UI specs (*.logged-out.spec.ts start anonymous)
│   ├── api/                       # API specs
│   ├── visual/                    # screenshot specs + __screenshots__ baselines
│   └── a11y/                      # axe-core specs
├── Dockerfile
├── playwright.config.ts
└── eslint.config.mjs, tsconfig.json, .prettierrc.json, .env.example
```

## Test suites

| Suite                              | Tags                          | Highlights                                                                                       |
| ---------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------ |
| Login (`login.logged-out.spec.ts`) | `@smoke` `@regression`        | Happy path, locked-out user, data-driven accepted/rejected users                                 |
| Inventory                          | `@smoke` `@regression`        | Catalogue integrity, parameterised sorting, product details                                      |
| Cart                               | `@smoke` `@regression`        | Add/remove, persistence, reset app state, state seeded outside the UI                            |
| Checkout                           | `@smoke` `@regression`        | End-to-end purchase; item total, 8% tax and grand total verified for several baskets; validation |
| Navigation                         | `@regression`                 | Side menu, logout and session protection                                                         |
| Network mocking                    | `@regression`                 | Aborted image requests; rewritten JavaScript bundle reflected in the UI                          |
| Posts API                          | `@api` `@smoke` `@regression` | Read contracts with strict schema validation, filtering, 404                                     |
| Bookings API                       | `@api` `@regression`          | Token auth, create → read → search → PUT → PATCH → 403s → DELETE                                 |
| Visual                             | `@visual`                     | Login, error state, inventory (footer masked), cart                                              |
| Accessibility                      | `@a11y` `@regression`         | No serious/critical WCAG 2.1 AA violations; best-practice allow-list                             |

## Running in Docker

The image is based on the official Playwright image, so browsers and system libraries are
included and the result matches CI.

```bash
docker build -t playwright-typescript-framework .

# Run everything; copy the HTML report back to the host
docker run --rm --ipc=host \
  -v "$PWD/playwright-report:/app/playwright-report" \
  playwright-typescript-framework

# Any Playwright CLI arguments can be appended
docker run --rm --ipc=host playwright-typescript-framework --project=api
```

`--ipc=host` is recommended by Playwright to stop Chromium running out of shared memory.

## Documentation

- [Architecture](docs/architecture.md) — layers, projects and dependency graph, design decisions
- [Writing tests](docs/writing-tests.md) — page object, component and fixture conventions, tagging, data
- [Configuration](docs/configuration.md) — environment variables, projects, timeouts, reporters
- [CI/CD](docs/ci-cd.md) — pipeline, sharding, report merging, GitHub Pages, visual baselines

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Mayur Mistry

The applications under test are public demo sites operated by third parties and are used
here for educational purposes only.
