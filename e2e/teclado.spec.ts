import { expect, test, type Locator, type Page } from '@playwright/test';
import {
    PRODUCT,
    addVisitorCookies,
    clearServerCart,
    closeDb,
    insertOrder,
    newDevice,
    removeOrder,
    restoreCheckout,
    signInWithApi,
    snapshotCheckout,
    TEST_USER,
    type CheckoutSnapshot,
} from './support';

/**
 * Teclado (A12, RNF2, WCAG 2.1.1 y 2.4.3): la compra hasta el paso de Pago y la cancelación de un
 * pedido se hacen sin ratón, solo con Tab, Shift+Tab, Enter, Espacio y las flechas. Y un diálogo
 * atrapa el foco mientras está abierto y lo devuelve al botón que lo abrió al cerrarse con Escape.
 * La única navegación que no es por teclado es abrir la portada; después, nada de `click()`.
 */

/** Cuántas veces se pulsa Tab, como máximo, hasta llegar a un elemento. */
const MAX_TABS = 150;

/** Describe el elemento que tiene el foco, para los mensajes de error. */
async function describeFocus(page: Page): Promise<string> {
    return page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return 'el documento';
        const text = (element.getAttribute('aria-label') ?? element.textContent ?? '')
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 40);
        return `<${element.tagName.toLowerCase()}> «${text}»`;
    });
}

/** ¿Tiene el foco este elemento? `false` si todavía no está en la página. */
async function hasFocus(target: Locator): Promise<boolean> {
    return target
        .first()
        .evaluate((element) => element === document.activeElement, undefined, { timeout: 1_000 })
        .catch(() => false);
}

/**
 * Lleva el foco a un elemento solo con el teclado: Tab hacia delante y, si no llega, Shift+Tab
 * hacia atrás (después de navegar, el punto de partida del foco no es el principio de la página).
 *
 * @param page - La página.
 * @param target - El elemento al que se quiere llegar; si hay varios, el primero.
 */
async function tabTo(page: Page, target: Locator): Promise<void> {
    await expect(target.first()).toBeVisible();
    for (const key of ['Tab', 'Shift+Tab']) {
        for (let i = 0; i < MAX_TABS; i++) {
            if (await hasFocus(target)) return;
            await page.keyboard.press(key);
        }
    }
    throw new Error(
        `No se llega con el teclado a ${target}. El foco está en ${await describeFocus(page)}`,
    );
}

/** Lleva el foco al elemento y pulsa una tecla. */
async function press(page: Page, target: Locator, key: string): Promise<void> {
    await tabTo(page, target);
    await page.keyboard.press(key);
}

/** Lleva el foco al campo y escribe. */
async function typeIn(page: Page, field: Locator, text: string): Promise<void> {
    await tabTo(page, field);
    await page.keyboard.type(text);
}

/**
 * Comprueba que el foco no sale del diálogo con Tab ni con Shift+Tab.
 *
 * @param page - La página.
 * @param dialog - El diálogo abierto.
 */
async function expectFocusTrapped(page: Page, dialog: Locator): Promise<void> {
    /** Dice si el foco sigue dentro del diálogo. */
    const inside = () =>
        dialog.evaluate((element) => element.contains(document.activeElement), undefined, {
            timeout: 2_000,
        });
    for (const key of ['Tab', 'Shift+Tab']) {
        for (let i = 0; i < 14; i++) {
            await page.keyboard.press(key);
            expect(await inside(), `Tras ${i + 1} × ${key} el foco salió del diálogo`).toBe(true);
        }
    }
}

test.describe('Recorrido de compra con teclado', () => {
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

    test('de la portada al paso de Pago, solo con teclado', async ({ page }) => {
        test.setTimeout(240_000);

        // Portada → listado
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await press(
            page,
            page.getByRole('navigation', { name: 'Principal' }).getByRole('link', {
                name: 'La tienda',
            }),
            'Enter',
        );
        await expect(page).toHaveURL(/\/productos$/);

        // Listado → ficha. Se busca por el nombre: según el catálogo, no está en la primera página
        await page.waitForLoadState('networkidle');
        await typeIn(page, page.getByRole('searchbox', { name: 'Buscar' }), PRODUCT.name);
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/\/productos\?q=/);
        await page.waitForLoadState('networkidle');
        await press(
            page,
            page
                .getByRole('region', { name: 'Productos' })
                .getByRole('link', { name: PRODUCT.name, exact: true }),
            'Enter',
        );
        await expect(page).toHaveURL(new RegExp(`/productos/${PRODUCT.slug}$`));

        // Ficha: cantidad con Espacio y añadir con Enter
        await page.waitForLoadState('networkidle');
        const quantity = page.getByRole('spinbutton').first();
        await press(page, page.getByRole('button', { name: 'Sumar' }), 'Space');
        await expect(quantity).toHaveValue('2');
        await press(page, page.getByRole('button', { name: 'Restar' }), 'Space');
        await expect(quantity).toHaveValue('1');
        await press(page, page.getByRole('button', { name: 'Añadir al carrito' }), 'Enter');
        await expect(page.getByText('Añadido al carrito')).toBeVisible();

        // Carrito → login
        await press(page, page.getByRole('link', { name: /^Carrito/ }), 'Enter');
        await expect(page).toHaveURL(/\/carrito$/);
        await expect(page.locator('tbody tr')).toHaveCount(1);
        await press(page, page.getByRole('link', { name: /^Continuar/ }), 'Enter');
        await expect(page).toHaveURL(/\/auth\/login\?callbackUrl=%2Fcheckout$/);

        // Login: dos campos y Enter en la contraseña
        await page.waitForLoadState('networkidle');
        await typeIn(page, page.getByLabel('Correo electrónico'), TEST_USER.email);
        await typeIn(page, page.getByLabel('Contraseña', { exact: true }), TEST_USER.password);
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/\/checkout$/);

        // Checkout, Datos: contacto y dirección nueva en un diálogo
        await expect(page.getByRole('heading', { name: 'Información de contacto' })).toBeVisible();
        await page.waitForLoadState('networkidle');
        await typeIn(page, page.getByLabel('Teléfono').first(), '600123456');
        await press(
            page,
            page.getByRole('button', { name: /^Añadir (nueva )?dirección$/ }),
            'Enter',
        );
        const dialog = page.getByRole('dialog', { name: 'Nueva dirección' });
        await expect(dialog).toBeVisible();
        await expectFocusTrapped(page, dialog);

        // Desplegable con teclado: Enter abre, las flechas llegan a la opción y Enter elige
        await press(page, dialog.getByRole('combobox', { name: 'Tipo de vía' }), 'Enter');
        // Hasta que no está abierta la lista, las teclas se pierden o se reparten mal
        await expect(page.getByRole('option', { name: 'Calle' })).toBeVisible();
        // Flechas hasta la opción (escribir para buscar depende del tiempo entre teclas y falla con carga)
        await page.keyboard.press('Home');
        for (let i = 0; i < 20; i++) {
            const actual = await page.evaluate(() => document.activeElement?.textContent?.trim());
            if (actual === 'Calle') break;
            await page.keyboard.press('ArrowDown');
        }
        await page.keyboard.press('Enter');
        await expect(dialog.getByRole('combobox', { name: 'Tipo de vía' })).toHaveText(/Calle/);

        await typeIn(page, dialog.getByLabel('Nombre de la vía'), 'Larios');
        await typeIn(page, dialog.getByLabel('Número'), '12');
        await typeIn(page, dialog.getByLabel('Código postal'), '28014');
        await typeIn(page, dialog.getByLabel('Ciudad'), 'Madrid');
        await expect(dialog.getByLabel('Provincia')).not.toHaveValue('');
        await typeIn(page, dialog.getByLabel('Teléfono'), '600123456');

        // Grupo de radios: las flechas mueven la elección dentro del grupo
        const envio = dialog.getByRole('radio', { name: 'Envío' });
        await tabTo(page, dialog.getByRole('radio').and(dialog.locator('[tabindex="0"]')));
        for (let i = 0; i < 3 && !(await envio.isChecked()); i++)
            await page.keyboard.press('ArrowRight');
        await expect(envio).toBeChecked();

        await press(page, dialog.getByRole('button', { name: 'Guardar dirección' }), 'Enter');
        await expect(dialog).toBeHidden();
        await expect(page.locator('[data-selected]').filter({ hasText: /Larios/ })).toBeVisible();

        await press(page, page.getByRole('button', { name: 'Continuar pago' }), 'Enter');
        await expect(page).toHaveURL(/\/checkout\/pago$/, { timeout: 90_000 });
        await expect(page.getByRole('heading', { name: 'Pago', level: 1 })).toBeVisible();
    });
});

test.describe('Diálogo de cancelar un pedido', () => {
    let order: { orderId: number; addressId: number };

    test.beforeAll(async () => {
        order = await insertOrder();
    });
    test.afterAll(async () => {
        await removeOrder(order);
        await closeDb();
    });

    test('atrapa el foco y lo devuelve al botón al cerrarse con Escape', async ({ browser }) => {
        const device = await newDevice(browser);
        try {
            await signInWithApi(device);
            const page = await device.newPage();
            await page.goto(`/pedidos/${order.orderId}`);
            await expect(
                page.getByRole('heading', { name: `Pedido #PJ-${order.orderId}` }),
            ).toBeVisible();
            await page.waitForLoadState('networkidle');

            const opener = page.getByRole('button', { name: 'Cancelar pedido' });
            await press(page, opener, 'Enter');
            const dialog = page.getByRole('alertdialog');
            await expect(dialog.getByText('Esta acción no se puede deshacer')).toBeVisible();

            await expectFocusTrapped(page, dialog);

            await page.keyboard.press('Escape');
            await expect(dialog).toBeHidden();
            await expect(opener).toBeFocused();
        } finally {
            await device.close();
        }
    });
});
