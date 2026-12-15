/**
 * Config used only by `playwright merge-reports` in CI.
 *
 * The visual job runs inside the Playwright container (tests at /__w/...),
 * while the sharded jobs run on the host runner (/home/runner/...). Without an
 * explicit testDir, merge-reports refuses to combine blob reports that recorded
 * different test roots.
 */
export default {
  testDir: './tests',
  reporter: [['html', { open: 'never' }]],
};
