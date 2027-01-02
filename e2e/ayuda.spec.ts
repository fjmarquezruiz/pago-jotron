import { expect, test } from '@playwright/test';
import { EDITOR_USER, newDevice, signInWithApi } from './support';

/** Ayuda en la aplicación (3.8.3). */
test('la ayuda se abre sin cuenta ni verificación de edad, y su índice lleva a cada apartado', async ({
    browser,
}) => {
    const context = await newDevice(browser, { ageVerified: false });
    const page = await context.newPage();

    await page.goto('/ayuda');
    await expect(page).toHaveURL(/\/ayuda$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Ayuda' })).toBeVisible();

    const index = page.getByRole('navigation', { name: 'Apartados de la ayuda' });
    const links = index.getByRole('link');
    for (const href of await links.evaluateAll((a) => a.map((l) => l.getAttribute('href')!))) {
        await expect(page.locator(href), href).toBeAttached();
    }

    // El índice sigue a la vista al bajar y marca el apartado que se está leyendo.
    await page.locator('#pago').evaluate((section) => section.scrollIntoView());
    const current = index.getByRole('link', { name: 'Comprar y pagar' });
    await expect(current).toBeInViewport();
    await expect(current).toHaveAttribute('aria-current', 'location');

    // Todas las capturas existen.
    const captures = await page
        .locator('main figure a')
        .evaluateAll((a) => a.map((l) => l.getAttribute('href')!));
    expect(captures.length).toBeGreaterThan(0);
    for (const capture of captures) {
        expect((await context.request.get(capture)).ok(), capture).toBeTruthy();
    }
    await context.close();
});

test('en móvil el índice se abre con un botón y se cierra al elegir un apartado', async ({
    browser,
}) => {
    const context = await newDevice(browser);
    const page = await context.newPage();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/ayuda');

    const dialog = page.getByRole('dialog', { name: 'Apartados de la ayuda' });
    await expect(async () => {
        await page.getByRole('button', { name: 'Índice' }).click();
        await expect(dialog).toBeVisible({ timeout: 2_000 });
    }).toPass();
    await dialog.getByRole('link', { name: 'Comprar y pagar' }).click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#pago$/);
    await expect(page.locator('#pago')).toBeFocused();
    await expect(page.locator('#pago')).toBeInViewport();
    await context.close();
});

test('el bloque del panel solo lo ven el editor y el administrador', async ({ browser }) => {
    const context = await newDevice(browser);
    const page = await context.newPage();
    const index = page.getByRole('navigation', { name: 'Apartados de la ayuda' });
    const panel = index.getByRole('link', { name: 'Entrar y panel de control' });

    await page.goto('/ayuda');
    await expect(index).toBeVisible();
    await expect(panel).toHaveCount(0);
    await expect(page.locator('#panel')).toHaveCount(0);

    await signInWithApi(context, EDITOR_USER);
    await page.reload();
    await expect(panel).toBeVisible();
    await expect(page.locator('#panel')).toBeAttached();
    await context.close();
});
