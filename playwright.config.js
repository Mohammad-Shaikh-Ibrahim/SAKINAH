import { defineConfig, devices } from '@playwright/test';

const executablePath = process.env.SAKINAH_CHROMIUM;
export default defineConfig({
    testDir: './tests/e2e',
    use: {
        baseURL: 'http://127.0.0.1:4186/SAKINAH/',
        launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : undefined,
    },
    webServer: {
        command: 'node tests/e2e/serve-pages.mjs',
        url: 'http://127.0.0.1:4186/SAKINAH/',
        reuseExistingServer: false,
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
        { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
    ],
    workers: 1,
});
