import { expect, test } from '@playwright/test';

test('rechazar las cookies: el banner no vuelve y el pie lo abre otra vez', async ({ page }) => {
    // `/privacidad` se lee sin sesión y sin verificar la edad.
    await page.goto('/privacidad');
    const banner = page.getByRole('region', { name: 'Valoramos tu privacidad' });
    await banner.getByRole('button', { name: 'Rechazar todo' }).click();
    await expect(banner).toBeHidden();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Información legal' })).toBeVisible();
    await expect(banner).toBeHidden();
    const cookies = await page.context().cookies();
    expect(cookies.find(({ name }) => name === 'cookie_consent')?.value).toBe('1.0');

    await page.getByRole('button', { name: 'Configurar cookies' }).click();
    await expect(banner.getByRole('checkbox', { name: 'Análisis' })).not.toBeChecked();
});

test('las cuatro páginas legales se abren sin sesión ni verificar la edad', async ({ page }) => {
    for (const path of ['/aviso-legal', '/privacidad', '/cookies', '/condiciones']) {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        expect(new URL(page.url()).pathname).toBe(path);
    }
});
