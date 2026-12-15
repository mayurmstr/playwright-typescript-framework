# Architecture

## Layers

The framework is split into layers that each depend only on the layers below them.

```mermaid
flowchart TB
    Specs["Specs — tests/**/*.spec.ts<br/>what is being verified"]
    Fixtures["Fixtures — src/fixtures<br/>wiring and lifecycle"]
    Pages["Page objects — src/pages<br/>one class per screen"]
    Components["Components — src/components<br/>UI shared across screens"]
    Clients["API clients — src/api<br/>typed HTTP + zod contracts"]
    Data["Test data — src/data<br/>catalogue, users, factories, builders"]
    Support["Config & utils — src/config, src/utils"]

    Specs --> Fixtures
    Specs --> Data
    Fixtures --> Pages
    Fixtures --> Clients
    Pages --> Components
    Pages --> Support
    Clients --> Support
    Data --> Support
```

| Layer            | Responsibility                                               | Must not                              |
| ---------------- | ------------------------------------------------------------ | ------------------------------------- |
| **Specs**        | Describe behaviour in domain language; arrange, act, assert  | Contain raw selectors or HTTP details |
| **Fixtures**     | Construct page objects and clients, own setup/teardown       | Contain assertions about the product  |
| **Page objects** | Expose locators and user-level actions for one screen        | Know about other screens' internals   |
| **Components**   | Encapsulate UI that appears on many screens                  | Navigate on their own                 |
| **API clients**  | Send requests, validate status and schema, return typed data | Assert business rules                 |
| **Data**         | Provide deterministic oracles and randomised inputs          | Perform I/O                           |
| **Config/utils** | Typed environment, pure helpers                              | Depend on any layer above             |

### Page objects

`BasePage` defines the contract every screen follows:

- `path` — the route relative to `baseURL`
- `readyLocator` — an element whose visibility proves the screen has rendered
- `goto()` — navigates and waits until ready
- `expectLoaded()` — web-first assertion on both URL and `readyLocator`

Locators are created once in the constructor as `readonly` fields so specs can use them
directly with web-first assertions (`await expect(cartPage.items).toHaveCount(2)`), while
multi-step interactions are methods (`checkoutInformationPage.submit(customer)`).

### Components

The header, cart badge and side menu appear on every authenticated screen. Each is a
`BaseComponent` subclass and is composed into page objects
(`inventoryPage.header.cartBadge.expectCount(2)`), so a change to the header is made in one
place.

### API clients

`ApiClient` wraps Playwright's `APIRequestContext`. Its `send()` method:

1. sends the request,
2. checks the expected status code,
3. parses the JSON body,
4. validates it against a strict zod schema, and
5. returns it with the schema's static type.

A contract change therefore fails at the boundary with the URL, status and payload in the
error, instead of surfacing as a confusing assertion failure later. `raw()` is available for
negative tests that need the untouched `APIResponse`.

## Projects

```mermaid
flowchart LR
    setup["setup<br/>(auth.setup.ts)"]
    chromium["chromium<br/>full UI + a11y"]
    firefox["firefox<br/>@smoke"]
    webkit["webkit<br/>@smoke"]
    mchrome["mobile-chrome<br/>Pixel 7 · @smoke"]
    msafari["mobile-safari<br/>iPhone 14 · @smoke"]
    visual["visual<br/>Chromium · 1280×800"]
    loggedout["logged-out<br/>*.logged-out.spec.ts"]
    api["api<br/>no browser"]

    setup --> chromium & firefox & webkit & mchrome & msafari & visual
```

- `setup` signs in once through the UI and writes `playwright/.auth/standard-user.json`.
- Authenticated projects declare `dependencies: ['setup']` and
  `use.storageState` pointing at that file, so every test starts on a logged-in session
  without paying for a login.
- `logged-out` runs the `*.logged-out.spec.ts` files with an empty storage state and has no
  dependency on `setup`. Those files also call
  `test.use({ storageState: { cookies: [], origins: [] } })`, so they stay anonymous when the
  cross-browser projects pick them up for `@smoke`.
- `visual` runs only on Chromium, so there is one set of baselines per operating system.
- `api` has no device settings; API fixtures create their own request contexts, so no
  browser is ever launched.

## Key design decisions

| Decision                              | Why                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `data-test` as the test-id attribute  | The demo store exposes stable `data-test` hooks; `getByTestId` is used where no accessible role/name is unique            |
| Roles and placeholders first          | They mirror how users and assistive tech find elements and survive markup refactors                                       |
| Catalogue in `src/data/products.ts`   | Gives price, tax and sorting tests an independent oracle instead of trusting the UI to check itself                       |
| Money in integer cents                | Avoids floating-point drift (`0.1 + 0.2`) in total and tax assertions                                                     |
| Strict zod schemas (`z.strictObject`) | An added field is a contract change and should be noticed                                                                 |
| JSONPlaceholder read-only             | Its writes are simulated (not persisted) and were intermittently returning HTTP 502; Restful Booker covers real CRUD      |
| State seeding via localStorage        | The store has no backend API; its persisted cart _is_ the state layer, so seeding it is the API-equivalent "arrange" step |
| Per-OS visual baselines               | Font rasterisation differs between macOS and Linux; separate baselines keep both local runs and CI green                  |
