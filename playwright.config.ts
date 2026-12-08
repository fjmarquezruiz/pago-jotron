import { defineConfig, devices } from '@playwright/test';
import { BASE_URL } from './e2e/support';

/**
 * Pruebas E2E (`pnpm test:e2e`): el navegador, la app y la BD de verdad. Necesitan MySQL arrancado y
 * sembrado (`pnpm db:seed`) y Mailpit. En local reutilizan el servidor que haya en `BASE_URL` o
 * arrancan `pnpm dev`, y usan el Chrome del sistema (no hace falta descargar navegadores). En CI
 * arrancan `pnpm start` (hace falta `pnpm build` antes), usan el Chromium de Playwright
 * (`pnpm exec playwright install --with-deps chromium`) y dejan el informe en `playwright-report/`.
 */
export default defineConfig({
    testDir: './e2e',
    timeout: 120_000,
    expect: { timeout: 15_000 },
    // Las pruebas comparten un usuario y su carrito en la BD: de una en una.
    workers: 1,
    fullyParallel: false,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
    use: {
        baseURL: BASE_URL,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    projects: [
        {
            name: 'chrome',
            use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome' },
        },
    ],
    webServer: {
        command: `pnpm ${process.env.CI ? 'start' : 'dev'} -p ${new URL(BASE_URL).port || '3000'}`,
        // Una URL que contesta 200 al instante y no pasa por la verificación de edad (`/` redirige).
        url: `${BASE_URL}/api/auth/csrf`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
    },
});
