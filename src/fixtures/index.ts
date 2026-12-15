import { mergeTests } from '@playwright/test';
import { test as a11yTest } from './a11y.fixture';
import { test as apiTest } from './api.fixture';
import { test as pagesTest } from './pages.fixture';

/**
 * The single `test` object every spec imports. It merges the page-object,
 * API-client and accessibility fixtures; each fixture is created lazily, so an
 * API-only test never instantiates a page object and vice versa.
 */
export const test = mergeTests(pagesTest, apiTest, a11yTest);

export { expect } from '@playwright/test';
export type { A11yFixtures } from './a11y.fixture';
export type { ApiFixtures } from './api.fixture';
export type { PageFixtures } from './pages.fixture';
