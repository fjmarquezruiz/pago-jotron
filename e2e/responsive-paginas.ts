import {
    expect,
    type Browser,
    type BrowserContext,
    type Locator,
    type Page,
} from '@playwright/test';
import {
    ADMIN_USER,
    PRODUCT,
    addFromProductPage,
    clearServerCart,
    TEST_USER_ID,
    insertOrder,
    newDevice,
    productVariant,
    removeOrder,
    signInWithApi,
    sql,
} from './support';

/**
 * Las páginas y los anchos del responsive (A12, RNF2), comunes a `responsive.spec.ts` (que falla si
 * hay scroll horizontal) y a `informes/responsive.informe.ts` (capturas y controles táctiles).
 */

/**
 * Anchos de los breakpoints de `globals.css` y de Tailwind: 360 (2xs), 480 (xs), 640 (sm),
 * 768 (md), 1024 (lg), 1280 (xl, donde el carrito pasa de tarjetas a tabla), 1440 (2xl) y 1920 (4xl).
 */
export const WIDTHS = [360, 480, 640, 768, 1024, 1280, 1440, 1920] as const;

/** Alto del navegador en todas las medidas. */
export const HEIGHT = 900;

/** Quién mira la página. */
export type Session = 'anonimo' | 'cliente' | 'admin';

/** Sesiones con las que se recorren las páginas. */
export const SESSIONS: readonly Session[] = ['anonimo', 'cliente', 'admin'];

/** Una página que se mide. */
export interface PageCase {
    /** Nombre corto: sale en los mensajes y es el nombre del archivo de la captura. */
    name: string;
    path: string;
    /** `false` para la página que se ve antes de verificar la edad. */
    ageVerified?: boolean;
    /** Algo que tiene que verse para dar la página por cargada (las que se pintan en el cliente). */
    ready?: (page: Page) => Locator;
}

/** Ids de lo que las páginas necesitan que exista en la BD. */
interface Ids {
    orderId: number;
    productId: number;
}

/** Las páginas de cada tipo de sesión. */
function casesOf(session: Session, { orderId, productId }: Ids): PageCase[] {
    switch (session) {
        case 'anonimo':
            return [
                { name: 'portada', path: '/' },
                { name: 'productos', path: '/productos' },
                { name: 'ficha', path: `/productos/${PRODUCT.slug}` },
                { name: 'carrito', path: '/carrito', ready: (page) => page.locator('tbody tr') },
                { name: 'login', path: '/auth/login' },
                { name: 'registro', path: '/auth/registro' },
                { name: 'verificar-edad', path: '/verificar-edad', ageVerified: false },
                { name: 'legal', path: '/privacidad' },
                { name: 'contacto', path: '/contacto' },
                { name: 'la-bodega', path: '/la-bodega' },
                { name: 'preguntas-frecuentes', path: '/preguntas-frecuentes' },
                { name: 'ayuda', path: '/ayuda' },
                { name: '404', path: '/esta-pagina-no-existe' },
            ];
        case 'cliente':
            return [
                { name: 'cuenta-pedidos', path: '/cuenta/pedidos' },
                { name: 'pedido', path: `/pedidos/${orderId}` },
                {
                    name: 'checkout',
                    path: '/checkout',
                    ready: (page) => page.getByRole('heading', { name: 'Información de contacto' }),
                },
            ];
        case 'admin':
            return [
                { name: 'admin', path: '/admin' },
                { name: 'admin-pedidos', path: '/admin/pedidos' },
                { name: 'admin-productos', path: '/admin/productos' },
                { name: 'admin-producto', path: `/admin/productos/${productId}` },
                { name: 'admin-pedido', path: `/admin/pedidos/${orderId}` },
                { name: 'admin-usuario', path: `/admin/usuarios/${TEST_USER_ID}` },
            ];
    }
}

/** Abre una página y espera a que esté pintada del todo (datos, fuentes e imágenes). */
async function open(page: Page, { path, ready }: PageCase): Promise<void> {
    await page.goto(path);
    if (ready) await expect(ready(page).first()).toBeVisible();
    await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    // Si la sesión no valía, el middleware habría llevado a otra página y se mediría esa.
    expect(new URL(page.url()).pathname, `${path} redirige`).toBe(path);
}

/**
 * Prepara a quien mira (la sesión y, si hace falta, el carrito y un pedido), recorre sus páginas al
 * ancho dado y lo deja todo como estaba: carrito vacío, sin pedido ni dirección nuevos.
 *
 * @param browser - El navegador de la prueba.
 * @param session - Anónimo, cliente o administrador.
 * @param width - Ancho de la ventana, en px.
 * @param visit - Se llama con cada página ya abierta.
 */
export async function visitPages(
    browser: Browser,
    session: Session,
    width: number,
    visit: (page: Page, pageCase: PageCase) => Promise<void>,
): Promise<void> {
    const [{ id: productId }] = await sql<{ id: number }>(
        'SELECT product_id AS id FROM products WHERE slug = ?',
        [PRODUCT.slug],
    );
    const order = session === 'anonimo' ? null : await insertOrder();
    const contexts: BrowserContext[] = [];
    try {
        const cases = casesOf(session, { orderId: order?.orderId ?? 0, productId });
        if (session !== 'admin') await clearServerCart(browser);

        // Quien tiene la edad verificada; y, si hay una página previa a eso, otro dispositivo.
        const device = await newDevice(browser);
        contexts.push(device);
        if (session === 'cliente') await signInWithApi(device);
        if (session === 'admin') await signInWithApi(device, ADMIN_USER);
        const page = await device.newPage();
        await page.setViewportSize({ width, height: HEIGHT });
        // El carrito y el checkout necesitan un vino. El anónimo lo añade desde su ficha, como una
        // persona; el cliente lo tiene ya guardado en su cuenta (si no, al abrir la página la
        // sincronización con el carrito vacío del servidor pisaría el que acaba de añadir).
        if (session === 'anonimo') {
            await page.goto(`/productos/${PRODUCT.slug}`);
            await addFromProductPage(page);
        } else if (session === 'cliente') {
            const { variant_id } = await productVariant();
            const saved = await device.request.put('/api/carrito', {
                data: { items: [{ variantId: variant_id, quantity: 1 }] },
            });
            expect(saved.ok()).toBeTruthy();
        }

        for (const pageCase of cases) {
            let target = page;
            if (pageCase.ageVerified === false) {
                const visitor = await newDevice(browser, { ageVerified: false });
                contexts.push(visitor);
                target = await visitor.newPage();
                await target.setViewportSize({ width, height: HEIGHT });
            }
            await open(target, pageCase);
            await visit(target, pageCase);
        }
    } finally {
        await Promise.all(contexts.map((context) => context.close()));
        if (session !== 'admin') await clearServerCart(browser);
        if (order) await removeOrder(order);
    }
}
