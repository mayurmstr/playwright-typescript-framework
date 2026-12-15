import { test as setup } from '@fixtures';
import { config } from '@config';

/**
 * Signs in once through the real UI and persists the session (cookies + localStorage)
 * to disk. Every authenticated project depends on this project and starts each test
 * already logged in, which keeps the suite fast and removes login noise from traces.
 */
setup('authenticate as standard user', async ({ page, loginPage, inventoryPage }) => {
  const { username, password } = config.users.standard;

  await loginPage.goto();
  await loginPage.login(username, password);
  await inventoryPage.expectLoaded();

  await page.context().storageState({ path: config.paths.authState });
});
