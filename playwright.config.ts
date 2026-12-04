import { defineConfig, devices } from '@playwright/test';
import * as os from 'node:os';

const AUTH_FILE = '.auth/standard_user.json';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    [process.env.CI ? 'github' : 'list'],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true, // Playwright actions appear as steps in the report
        environmentInfo: {
          'Base URL': 'https://www.saucedemo.com',
          'Node.js': process.version,
          OS: `${os.type()} ${os.release()}`,
          Run: process.env.CI ? 'GitHub Actions' : 'local',
        },
      },
    ],
  ],

  use: {
    baseURL: 'https://www.saucedemo.com',
    // saucedemo marks every element with data-test, so getByTestId() reads it directly
    testIdAttribute: 'data-test',
    // Screenshots, video and trace are attached to failed tests in the Allure report
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // Logs in once and saves the session, so most tests start already signed in
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: AUTH_FILE },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: AUTH_FILE },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'], storageState: AUTH_FILE },
      dependencies: ['setup'],
    },
  ],
});
