import { expect, test } from '@playwright/test';
import { newDevice } from './support';

/** Ayuda en la aplicación (3.8.3). */
test('la ayuda se abre sin cuenta ni verificación de edad, y su índice lleva a cada apartado', async ({
    browser,
}) => {
    const context = await newDevice(browser, { ageVerified: false });
    const page = await context.newPage();

    await page.goto('/ayuda');
    await expect(page).toHaveURL(/\/ayuda$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Ayuda' })).toBeVisible();

    const links = page.getByRole('navigation', { name: 'Apartados de la ayuda' }).getByRole('link');
    for (const href of await links.evaluateAll((a) => a.map((l) => l.getAttribute('href')!))) {
        await expect(page.locator(href), href).toBeAttached();
    }
    await context.close();
});
