import { defineConfig } from '@playwright/test';

const previewCmd =
  process.platform === 'win32'
    ? 'py -3 preview.py --port 4040'
    : 'python3 preview.py --port 4040';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: false,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4040',
    channel: 'msedge',
    headless: true,
    trace: 'off',
  },
  webServer: {
    command: previewCmd,
    url: 'http://127.0.0.1:4040/',
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
    env: {
      PREVIEW_QUIET: '1',
    },
  },
});
