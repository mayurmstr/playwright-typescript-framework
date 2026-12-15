# Writing tests

## Anatomy of a spec

```ts
import { test, expect } from '@fixtures';
import { PRODUCTS } from '@data/products';

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test(
    'adding a product updates the badge',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage }) => {
      await inventoryPage.addToCart(PRODUCTS.backpack.name);

      await inventoryPage.header.cartBadge.expectCount(1);
    },
  );
});
```

Rules of thumb:

- **Always import `test` and `expect` from `@fixtures`** (`src/fixtures`), never from `@playwright/test`
  directly, so every fixture is available.
- Ask for page objects and API clients as fixtures; do not `new` them in specs.
- Keep specs in domain language. If you are typing a selector in a spec, it belongs in a
  page object.
- Arrange → act → assert, separated by blank lines. Use `test.step` for long journeys.
- Use web-first assertions (`await expect(locator).toHaveText(...)`). Never use
  `waitForTimeout`.
- Each test must be independent. Every test gets a fresh browser context, so do not rely on
  state left by another test (the only exception is an explicit `serial` API lifecycle).

## Tags

Tags use Playwright's `tag` option so they appear in reports and can be filtered with
`--grep`.

| Tag           | Meaning                                              | Where it runs        |
| ------------- | ---------------------------------------------------- | -------------------- |
| `@smoke`      | Critical path; must pass on every browser and device | All browser projects |
| `@regression` | Full functional coverage                             | Chromium (and API)   |
| `@api`        | No browser required                                  | `api` project        |
| `@visual`     | Screenshot comparison                                | `visual` project     |
| `@a11y`       | axe-core scan                                        | Chromium             |

Put a tag on the `describe` when it applies to every test inside it.

## Page object conventions

```ts
export class CartPage extends BasePage {
  protected readonly path = '/cart.html';

  readonly header: HeaderComponent; // composed components
  readonly items: Locator; // public, readonly locators

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.items = page.getByTestId('cart-list').getByTestId('inventory-item');
  }

  protected get readyLocator(): Locator {
    return this.items.first();
  }

  async remove(name: string): Promise<void> {
    /* ... */
  } // user-level actions
}
```

- One class per screen, named `<Screen>Page`, extending `BasePage`.
- Declare `path` and `readyLocator`; `goto()` and `expectLoaded()` come for free.
- Locator priority: `getByRole` → `getByPlaceholder`/`getByLabel` → `getByTestId`. No XPath,
  no CSS classes unless there is genuinely no alternative.
- Expose locators as `readonly` fields so specs can assert on them; expose multi-step
  interactions as `async` methods with explicit `Promise<...>` return types.
- Page objects may contain _readiness_ assertions (`expectLoaded`, `expectError`) but not
  business assertions — those belong in the spec.
- Scope repeated elements by filtering on a child: `productCard(name)` finds the card that
  has a name element with that exact text, then actions are taken inside it.

### Components

UI shared by several screens (header, cart badge, side menu) lives in `src/components`,
extends `BaseComponent`, and is composed into page objects. Add a component when the same
locators would otherwise be duplicated across two or more page objects.

## Fixture conventions

Fixtures live in `src/fixtures` and are merged into a single `test` in `index.ts`:

```ts
export const test = mergeTests(pagesTest, apiTest, a11yTest);
```

To add one:

1. Declare its type in an interface (e.g. `PageFixtures`).
2. Implement it with `base.extend<YourFixtures>({ ... })`. Anything created before
   `await use(value)` is setup; anything after is teardown.
3. If it is a new category, add it to `mergeTests` in `src/fixtures/index.ts`.

```ts
bookingApi: async ({ playwright }, use) => {
  const request = await playwright.request.newContext({ baseURL: config.api.bookingBaseUrl });
  const client = new BookingApi(request);
  await client.authenticate(username, password);   // setup
  await use(client);
  await request.dispose();                          // teardown
},
```

Fixtures are lazy: a test that does not ask for `bookingApi` never authenticates.

## Test data

- **Oracles** — `src/data/products.ts` and `src/data/users.ts` hold the expected catalogue
  and accounts. Assert against these rather than reading expected values from the UI.
- **Factories** — `createCheckoutCustomer(overrides?)` returns a random but valid customer.
  Override only what the test is about: `createCheckoutCustomer({ postalCode: '' })`.
- **Builders** — `new BookingBuilder().withGuest('Ada', 'Lovelace').withStay(3).build()`
  for objects with many fields where tests vary different subsets.
- **Data-driven tests** — loop over a typed array and generate one test per row, with the
  row in the title so failures are self-describing:

  ```ts
  for (const attempt of REJECTED_LOGINS) {
    test(`rejects ${attempt.description}`, async ({ loginPage }) => {
      /* ... */
    });
  }
  ```

## Authenticated vs. logged-out tests

UI specs start logged in by default (see [architecture](architecture.md#projects)). A spec that
needs an anonymous browser must:

1. be named `*.logged-out.spec.ts`, and
2. call `test.use({ storageState: { cookies: [], origins: [] } })` at the top.

## API tests

- Validate shape in the client (zod schema) and behaviour in the spec.
- Add a schema to `src/api/schemas`, a method to the relevant client, then a spec under
  `tests/api`.
- Use `raw()`/`getRaw()` style methods for negative tests that assert on status codes.

## Visual tests

- Use stable, deterministic states. Mask anything that changes on its own (dates, counters)
  with the `mask` option.
- Prefer element screenshots (`expect(locator).toHaveScreenshot()`) over full pages when only
  one region matters.
- Baselines are stored per OS in `tests/visual/__screenshots__`.

To update baselines after an intentional UI change:

```bash
# macOS / local OS baselines
npm run test:visual:update

# Linux baselines used by CI, generated in the same image CI uses
docker run --rm --ipc=host \
  -v "$PWD/tests/visual/__screenshots__:/app/tests/visual/__screenshots__" \
  $(docker build -q .) --project=visual --update-snapshots
```

Review the new images in the diff before committing them.

## Accessibility tests

Use the `makeAxeBuilder` fixture, which is preconfigured for WCAG 2.1 A/AA. The policy is no
serious or critical violations. If a third-party issue must be tolerated, add it to an
explicit allow-list with a comment explaining why — never disable a rule silently.

## Network mocking

Use `page.route` before navigation:

- `route.abort()` to simulate failures,
- `route.fulfill({ ... })` to stub a response,
- `route.fetch()` + `route.fulfill({ response, body })` to modify a real response.

See `tests/ui/network-mocking.spec.ts`.
