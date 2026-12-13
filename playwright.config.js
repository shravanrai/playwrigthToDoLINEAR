const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: '.',
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    headless: false,
    video: 'on',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});