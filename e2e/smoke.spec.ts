import { expect, test, type Page } from '@playwright/test';
import { formatCents } from '@/lib/cart/totals';
import {
    PRODUCT,
    addFromProductPage,
    addVisitorCookies,
    clearServerCart,
    closeDb,
    fillDatosAndContinue,
    productVariant,
    restoreCheckout,
    signInWithForm,
    snapshotCheckout,
    sql,
    type CheckoutSnapshot,
} from './support';

/**
 * RNF2: el recorrido de compra hasta antes de pagar, en todos los navegadores, en móvil y en tablet.
 * Usa el `page` de Playwright, que hereda el dispositivo del proyecto. No se paga: el cobro con
 * tarjeta lo cubre `checkout.spec.ts` en Chrome. Al terminar borra la dirección que crea, devuelve
 * el perfil y vacía el carrito del cliente de prueba.
 */

/** Por debajo de `lg` los enlaces de la cabecera pasan al menú móvil. */
const MENU_BREAKPOINT = 1024;

/** Va de la portada al listado como lo haría una persona en ese tamaño de pantalla. */
async function goToShop(page: Page): Promise<void> {
    if ((page.viewportSize()?.width ?? 0) >= MENU_BREAKPOINT) {
        await page
            .getByRole('navigation', { name: 'Principal' })
            .getByRole('link', { name: 'La tienda' })
            .click();
        return;
    }
    const menu = page.getByRole('dialog', { name: 'Menú' });
    // El clic puede llegar antes de que React esté listo.
    await expect(async () => {
        await page.getByRole('button', { name: 'Abrir menú' }).click();
        await expect(menu).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    await menu.getByRole('link', { name: 'La tienda' }).click();
    await expect(menu).toBeHidden();
}

let before: CheckoutSnapshot;

test.beforeEach(async ({ browser, context }) => {
    await addVisitorCookies(context);
    await clearServerCart(browser);
    before = await snapshotCheckout();
});
test.afterEach(async ({ page }) => {
    await page.close(); // para que no escriba nada mientras se restaura
    await restoreCheckout(before);
});
test.afterAll(async () => {
    await closeDb();
});

test(
    'compra hasta el paso de Pago, con el resumen y el total',
    { tag: '@smoke' },
    async ({ page }) => {
        test.setTimeout(240_000);
        const { price } = await productVariant();

        await page.goto('/');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(
            'Vinos nacidos en los Montes de Málaga',
        );

        await goToShop(page);
        await expect(page).toHaveURL(/\/productos$/);
        await page
            .getByRole('region', { name: 'Productos' })
            .getByRole('link', { name: PRODUCT.name, exact: true })
            .click();
        await expect(page).toHaveURL(new RegExp(`/productos/${PRODUCT.slug}$`));

        await addFromProductPage(page);
        await page.goto('/carrito');
        await expect(page.locator('tbody tr')).toHaveCount(1);
        await page.getByRole('link', { name: /^Continuar/ }).click();
        await expect(page).toHaveURL(/\/auth\/login\?callbackUrl=%2Fcheckout$/);
        await signInWithForm(page);
        await expect(page).toHaveURL(/\/checkout$/);

        await fillDatosAndContinue(page);

        await expect(page.getByRole('heading', { name: 'Pago', level: 1 })).toBeVisible();
        const summary = page.getByRole('complementary', { name: 'Resumen del pedido' });
        await expect(summary).toBeVisible();
        const shippingId = await summary
            .getByRole('radio', { checked: true })
            .getAttribute('value');
        const [{ cost }] = await sql<{ cost: string }>(
            'SELECT cost FROM shipping_types WHERE shipping_type_id = ?',
            [Number(shippingId)],
        );
        const total = formatCents(Math.round((Number(price) + Number(cost)) * 100));
        const totalRow = summary.getByText('Total', { exact: true }).locator('..');
        await totalRow.scrollIntoViewIfNeeded();
        await expect(totalRow).toBeInViewport();
        await expect(totalRow).toContainText(total);
    },
);
