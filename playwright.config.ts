import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: { browserName: 'chromium', headless: true, trace: 'retain-on-failure' },
  webServer: ['inspire', 'observe', 'participate', 'engineer'].map(
    (site, i) => ({
      command: `npm run preview --workspace=@circumscope/${site} -- --ignore-lock`,
      url: `http://127.0.0.1:${4321 + i}`,
      reuseExistingServer: !process.env.CI,
      env: { ASTRO_TELEMETRY_DISABLED: '1' },
      timeout: 30000,
    }),
  ),
});
