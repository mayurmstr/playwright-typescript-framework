import type { Locator, Page } from '@playwright/test';

/** A reusable fragment of UI scoped to a root locator. */
export abstract class BaseComponent {
  protected constructor(
    protected readonly page: Page,
    protected readonly root: Locator,
  ) {}
}
