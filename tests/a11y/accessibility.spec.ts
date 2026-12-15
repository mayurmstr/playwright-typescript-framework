import { test, expect } from '@fixtures';
import { AxeBuilder } from '@axe-core/playwright';

type Violation = Awaited<ReturnType<AxeBuilder['analyze']>>['violations'][number];

/** Only violations at these impact levels fail the build. */
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);

function blocking(violations: Violation[]): string[] {
  return violations
    .filter((v) => v.impact && BLOCKING_IMPACTS.has(v.impact))
    .map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.length} node(s)`);
}

/**
 * Known findings in the third-party site under test that we cannot fix. They come from
 * axe's *best-practice* rule set (not WCAG success criteria) and are both rated moderate:
 *  - page-has-heading-one: the app renders no <h1>.
 *  - region: on the login page some content sits outside any landmark.
 * Listing them explicitly means a *new* best-practice issue still fails the suite.
 */
const KNOWN_BEST_PRACTICE_ISSUES = new Set(['page-has-heading-one', 'region']);

/**
 * Automated accessibility scans with axe-core.
 *
 * Policy: a WCAG 2.1 A/AA scan must report no serious or critical violations. At the time
 * of writing it reports none at any impact level on these pages. The full scan, which adds
 * axe's best-practice rules, may only report the documented issues above.
 */
test.describe('Accessibility', { tag: ['@a11y', '@regression'] }, () => {
  const PAGES = [
    { name: 'inventory', path: '/inventory.html' },
    { name: 'cart', path: '/cart.html' },
    { name: 'checkout information', path: '/checkout-step-one.html' },
  ] as const;

  for (const { name, path } of PAGES) {
    test(`${name} page has no serious or critical violations`, async ({
      page,
      makeAxeBuilder,
    }, testInfo) => {
      await page.goto(path);
      await expect(page.getByTestId('title')).toBeVisible();

      const results = await makeAxeBuilder().analyze();
      await testInfo.attach('axe-results', {
        body: JSON.stringify(results.violations, null, 2),
        contentType: 'application/json',
      });

      expect(blocking(results.violations)).toEqual([]);
    });
  }

  test.describe('logged out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('login page has no serious or critical violations', async ({
      loginPage,
      makeAxeBuilder,
    }) => {
      await loginPage.goto();

      const results = await makeAxeBuilder().analyze();

      expect(blocking(results.violations)).toEqual([]);
    });
  });

  test('best-practice scan reports only known, documented issues', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page.getByTestId('title')).toBeVisible();

    // A bare builder (no tag filter) runs every rule, including best practices.
    const results = await new AxeBuilder({ page }).analyze();
    const unexpected = results.violations
      .map((v) => v.id)
      .filter((id) => !KNOWN_BEST_PRACTICE_ISSUES.has(id));

    expect(unexpected).toEqual([]);
  });
});
