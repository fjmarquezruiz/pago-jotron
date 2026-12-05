import { expect, test } from '@playwright/test';

test('la portada lleva a la ficha de un producto', async ({ page }) => {
    // Verifica la edad como un visitante: sin la cookie, `/` redirige a `/verificar-edad`.
    const response = await page.request.post('/api/verificar-edad', {
        data: { birthDate: '1990-01-01' },
    });
    expect(response.ok()).toBe(true);

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Vinos nacidos en los Montes de Málaga',
    );
    const product = page
        .getByRole('region', { name: 'Más vendidos' })
        .getByRole('heading', { level: 3 })
        .first()
        .getByRole('link');
    const name = await product.innerText();
    await product.click();

    await expect(page).toHaveURL(/\/productos\/.+/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name);
});

test('el menú móvil se abre a pantalla completa y lleva a la tienda', async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 900 });
    await page.request.post('/api/verificar-edad', { data: { birthDate: '1990-01-01' } });
    await page.goto('/privacidad');
    await page.getByRole('button', { name: 'Rechazar todo' }).click();

    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    const menu = page.getByRole('dialog', { name: 'Menú' });
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: 'La tienda' }).click();

    await expect(page).toHaveURL(/\/productos$/);
    await expect(menu).toBeHidden();
});
