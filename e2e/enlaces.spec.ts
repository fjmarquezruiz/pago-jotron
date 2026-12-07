import { expect, test, type Page } from '@playwright/test';
import { newDevice } from './support';

/** Los enlaces internos que hay dentro de `selector`, sin repetir. */
async function internalLinks(page: Page, selector: string): Promise<string[]> {
    const hrefs = await page
        .locator(`${selector} a[href^="/"]`)
        .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    return hrefs.filter((href, i) => hrefs.indexOf(href) === i);
}

test('los enlaces de la cabecera y el pie llevan a una página que existe', async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await newDevice(browser);
    const page = await context.newPage();
    await page.goto('/');

    const links = [
        ...(await internalLinks(page, 'header')),
        ...(await internalLinks(page, 'footer')),
    ];
    expect(links.length).toBeGreaterThan(10);

    for (const href of links) {
        // Pestaña nueva: saltar a un `#ancla` de la misma página no daría código de estado.
        const page = await context.newPage();
        const response = await page.goto(href);
        const expected = new URL(href, page.url());
        expect.soft(response?.status(), href).toBeLessThan(400);
        expect.soft(new URL(page.url()).pathname, href).toBe(expected.pathname);
        if (expected.hash) await expect.soft(page.locator(expected.hash), href).toBeAttached();
        await page.close();
    }
    await context.close();
});

test('sin sesión, una dirección que no existe da el 404', async ({ browser }) => {
    const context = await newDevice(browser);
    const page = await context.newPage();

    const response = await page.goto('/no-existe');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
    await context.close();
});

test('sin sesión, las páginas privadas siguen pidiendo entrar', async ({ browser }) => {
    const context = await newDevice(browser);
    const page = await context.newPage();

    for (const path of ['/cuenta', '/checkout', '/admin', '/sistema-diseno', '/pedidos/1']) {
        await page.goto(path);
        expect(new URL(page.url()).pathname, path).toBe('/auth/login');
    }
    await context.close();
});

test('"Volver atrás" lleva a la portada si el 404 se abre en una pestaña nueva', async ({
    browser,
}) => {
    const context = await newDevice(browser);
    const origin = await context.newPage();
    await origin.goto('/la-bodega');

    const [page] = await Promise.all([
        context.waitForEvent('page'),
        origin.evaluate(() => void window.open('/no-existe', '_blank', 'noopener')),
    ]);
    const back = page.getByRole('button', { name: 'Volver atrás' });
    // El clic puede llegar antes de que React esté listo.
    await expect(async () => {
        await back.click({ timeout: 2_000 });
        await page.waitForURL((url) => url.pathname === '/', { timeout: 2_000 });
    }).toPass();

    await context.close();
});

test('"Volver atrás" vuelve a la página anterior si la hay', async ({ browser }) => {
    const context = await newDevice(browser);
    const page = await context.newPage();
    await page.goto('/la-bodega');
    await page.goto('/no-existe');

    await expect(async () => {
        await page.getByRole('button', { name: 'Volver atrás' }).click({ timeout: 2_000 });
        await page.waitForURL('**/la-bodega', { timeout: 2_000 });
    }).toPass();

    await context.close();
});
