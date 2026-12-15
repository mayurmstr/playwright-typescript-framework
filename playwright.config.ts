import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import { config } from './src/config/env';

const authState = config.paths.authState;

/** UI specs that must start without a session (login flows). */
const LOGGED_OUT_SPECS = /.*\.logged-out\.spec\.ts/;

const reporters: ReporterDescription[] = config.isCI
  ? [
      // Each shard writes a blob; the CI workflow merges them into one HTML report.
      ['blob'],
      ['list'],
      ['junit', { outputFile: 'reports/junit.xml' }],
      ['github'],
    ]
  : [
      ['list'],
      ['html', { open: 'never', outputFolder: 'playwright-report' }],
      ['junit', { outputFile: 'reports/junit.xml' }],
      ['allure-playwright', { resultsDir: 'allure-results' }],
    ];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: config.isCI,
  retries: config.isCI ? 2 : 0,
  workers: config.isCI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 7_500,
    toHaveScreenshot: {
      // Tolerate sub-pixel anti-aliasing noise, but nothing a human would notice.
      maxDiffPixelRatio: 0.01,
      animations: 'disabled',
      caret: 'hide',
    },
  },
  // Baselines are stored per project AND per OS, because font rendering differs between
  // macOS and Linux. CI (Linux) baselines are generated inside the official Playwright
  // Docker image so they match the GitHub-hosted runner pixel for pixel.
  snapshotPathTemplate:
    '{testDir}/{testFileDir}/__screenshots__/{testFileName}/{arg}-{projectName}-{platform}{ext}',
  reporter: reporters,
  outputDir: 'test-results',

  use: {
    baseURL: config.ui.baseUrl,
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  projects: [
    // ---- Authentication -------------------------------------------------------------------
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // ---- Full UI regression on Chromium ---------------------------------------------------
    {
      name: 'chromium',
      testMatch: ['ui/**/*.spec.ts', 'a11y/**/*.spec.ts'],
      testIgnore: LOGGED_OUT_SPECS,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: authState },
    },
    {
      // Specs that need a clean, unauthenticated browser. No dependency on `setup`.
      name: 'logged-out',
      testMatch: LOGGED_OUT_SPECS,
      use: { ...devices['Desktop Chrome'], storageState: { cookies: [], origins: [] } },
    },

    // ---- Cross-browser and mobile smoke ---------------------------------------------------
    {
      name: 'firefox',
      testMatch: 'ui/**/*.spec.ts',
      grep: /@smoke/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Firefox'], storageState: authState },
    },
    {
      name: 'webkit',
      testMatch: 'ui/**/*.spec.ts',
      grep: /@smoke/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Safari'], storageState: authState },
    },
    {
      name: 'mobile-chrome',
      testMatch: 'ui/**/*.spec.ts',
      grep: /@smoke/,
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'], storageState: authState },
    },
    {
      name: 'mobile-safari',
      testMatch: 'ui/**/*.spec.ts',
      grep: /@smoke/,
      dependencies: ['setup'],
      use: { ...devices['iPhone 14'], storageState: authState },
    },

    // ---- Visual regression (Chromium only, so there is one set of baselines) ---------------
    {
      name: 'visual',
      testMatch: 'visual/**/*.spec.ts',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: authState,
        viewport: { width: 1280, height: 800 },
      },
    },

    // ---- API (no browser is launched) -----------------------------------------------------
    {
      name: 'api',
      testMatch: 'api/**/*.spec.ts',
      use: { baseURL: config.api.baseUrl },
    },
  ],
});
