import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Common behaviour shared by every page object.
 *
 * Subclasses declare a relative `path` and a `readyLocator` — an element that proves
 * the page has rendered — so `goto()` and `expectLoaded()` work uniformly.
 */
export abstract class BasePage {
  /** Path relative to `baseURL`, e.g. `/inventory.html`. */
  protected abstract readonly path: string;

  protected constructor(protected readonly page: Page) {}

  /** An element whose visibility signals that the page is ready for interaction. */
  protected abstract get readyLocator(): Locator;

  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.expectLoaded();
  }

  /** Asserts the browser is on this page and it has rendered. */
  async expectLoaded(options: { timeout?: number } = {}): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(this.path)}$`), options);
    await expect(this.readyLocator).toBeVisible(options);
  }

  get url(): string {
    return this.page.url();
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
