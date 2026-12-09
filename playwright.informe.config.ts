import { defineConfig } from '@playwright/test';
import base from './playwright.config';

/**
 * Configuración del informe de responsive (`pnpm responsive:informe`): las capturas y los controles
 * táctiles de `e2e/informes/`. Mismo servidor y BD que las E2E, solo en Chrome y sin reintentos. No
 * corre con `pnpm test:e2e` ni en la CI: tarda y deja archivos en `capturas/`.
 */
export default defineConfig({
    ...base,
    testMatch: /.*\.informe\.ts/,
    retries: 0,
    reporter: 'list',
    projects: base.projects?.filter(({ name }) => name === 'chrome'),
});
