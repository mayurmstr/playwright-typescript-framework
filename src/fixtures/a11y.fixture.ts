import { AxeBuilder } from '@axe-core/playwright';
import { test as base } from '@playwright/test';

export interface A11yFixtures {
  /** Returns a pre-configured axe scanner for the current page (WCAG 2.x A/AA rules). */
  makeAxeBuilder: () => AxeBuilder;
}

export const test = base.extend<A11yFixtures>({
  makeAxeBuilder: async ({ page }, use) => {
    await use(() =>
      new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']),
    );
  },
});
