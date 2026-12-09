import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { chooseOption, closeDb, newDevice, sql } from './support';

/**
 * RF5: búsqueda por texto (nombre y descripción) y filtros del listado, que viajan en la URL. Los
 * resultados esperados se leen de la BD en cada prueba: en local puede haber más productos que los
 * del seed, así que no se da por hecho cuántos salen. Solo se lee, no hay nada que restaurar.
 */

/** El listado enseña 12 productos por página. */
const PAGE_SIZE = 12;

/**
 * Nombres de los productos a la venta que cumplen `condition`: sin bloquear el producto, su bodega
 * ni su D.O., y con alguna presentación sin bloquear.
 *
 * @param condition - Condición SQL sobre `p` (products); `MIN(v.price)` se filtra con `having`.
 * @param params - Valores de los `?`, primero los de `condition`.
 * @param having - Condición sobre el precio mínimo.
 */
async function onSale(condition: string, params: unknown[] = [], having = 'TRUE') {
    const rows = await sql<{ name: string }>(
        `SELECT p.name FROM products p
         JOIN wineries w ON w.winery_id = p.winery_id AND NOT w.is_blocked
         JOIN guarantees_of_origin g
             ON g.guarantee_of_origin_id = p.guarantee_of_origin_id AND NOT g.is_blocked
         JOIN product_variants v ON v.product_id = p.product_id AND NOT v.is_blocked
         WHERE NOT p.is_blocked AND (${condition})
         GROUP BY p.product_id, p.name HAVING ${having}`,
        params,
    );
    return rows.map(({ name }) => name);
}

/** Comprueba que el listado enseña exactamente esos productos (o una página de ellos). */
async function expectResults(page: Page, expected: string[]): Promise<void> {
    const total = expected.length;
    await expect(
        page.getByText(total === 1 ? 'Mostrando 1 producto' : `Mostrando ${total} productos`),
    ).toBeVisible();
    const names = page
        .getByRole('region', { name: 'Productos' })
        .getByRole('heading', { level: 3 });
    await expect(names).toHaveCount(Math.min(total, PAGE_SIZE));
    for (const name of await names.allTextContents()) expect(expected).toContain(name.trim());
}

/** El desplegable de la barra de filtros con ese nombre. */
const filter = (page: Page, name: string) =>
    page.getByRole('group', { name: 'Filtrar por' }).getByRole('combobox', { name });

/** El valor del parámetro `key` de la URL actual. */
const param = (page: Page, key: string) => new URL(page.url()).searchParams.get(key);

/** Busca en el buscador del listado. Reintenta: escribir antes de que React hidrate no busca. */
async function search(page: Page, text: string): Promise<void> {
    const field = page.getByRole('search').getByLabel('Buscar');
    await expect(async () => {
        await field.fill('');
        await field.fill(text);
        await field.press('Enter');
        await expect.poll(() => param(page, 'q'), { timeout: 3_000 }).toBe(text);
    }).toPass({ timeout: 30_000 });
}

let context: BrowserContext;
let page: Page;

test.beforeEach(async ({ browser }) => {
    context = await newDevice(browser);
    page = await context.newPage();
    await page.goto('/productos');
});
test.afterEach(async () => {
    await context.close();
});
test.afterAll(async () => {
    await closeDb();
});

for (const [field, text, product] of [
    ['nombre', 'Tinto Roble', 'Jotrón Tinto Roble'],
    // "paseros" está en la descripción del moscatel, no en su nombre.
    ['descripción', 'paseros', 'Jotrón Moscatel Dulce'],
]) {
    test(`busca por ${field}`, async () => {
        const expected = await onSale('p.name LIKE ? OR p.description LIKE ?', [
            `%${text}%`,
            `%${text}%`,
        ]);
        expect(expected).toContain(product);

        await search(page, text);

        await expectResults(page, expected);
    });
}

test('filtra por tipología y bodega a la vez, y los dos van en la URL', async () => {
    const [{ id: typology }] = await sql<{ id: number }>(
        "SELECT typology_id AS id FROM typologies WHERE name = 'Tinto'",
    );
    const [{ id: winery }] = await sql<{ id: number }>(
        "SELECT winery_id AS id FROM wineries WHERE name = 'Bodega Pago de Jotrón'",
    );
    const expected = await onSale('p.typology_id = ? AND p.winery_id = ?', [typology, winery]);
    expect(expected).toContain('Jotrón Tinto Roble');

    await chooseOption(page, filter(page, 'Tipología'), 'Tinto');
    await expect.poll(() => param(page, 'tipologia')).toBe(String(typology));
    await chooseOption(page, filter(page, 'Bodega'), 'Bodega Pago de Jotrón');
    await expect.poll(() => param(page, 'bodega')).toBe(String(winery));
    expect(param(page, 'tipologia')).toBe(String(typology));

    await expectResults(page, expected);
});

test('filtra por denominación de origen', async () => {
    const [{ id }] = await sql<{ id: number }>(
        "SELECT guarantee_of_origin_id AS id FROM guarantees_of_origin WHERE name = 'Sierras de Málaga'",
    );
    const expected = await onSale('p.guarantee_of_origin_id = ?', [id]);

    await chooseOption(page, filter(page, 'Denominación'), 'Sierras de Málaga');

    await expect.poll(() => param(page, 'do')).toBe(String(id));
    await expectResults(page, expected);
});

test('filtra por uva', async () => {
    const [{ id }] = await sql<{ id: number }>(
        "SELECT grape_id AS id FROM grapes WHERE name = 'Tempranillo'",
    );
    const expected = await onSale(
        'EXISTS (SELECT 1 FROM product_grapes pg WHERE pg.product_id = p.product_id AND pg.grape_id = ?)',
        [id],
    );

    await chooseOption(page, filter(page, 'Uva'), 'Tempranillo');

    await expect.poll(() => param(page, 'uva')).toBe(String(id));
    await expectResults(page, expected);
});

test('filtra por añada', async () => {
    const expected = await onSale('p.vintage = ?', [2023]);

    await chooseOption(page, filter(page, 'Añada'), '2023');

    await expect.poll(() => param(page, 'anada')).toBe('2023');
    await expectResults(page, expected);
});

test('filtra por precio, según la presentación más barata', async () => {
    const expected = await onSale('TRUE', [], 'MIN(v.price) < 10');

    await chooseOption(page, filter(page, 'Precio'), 'Menos de 10 €');

    await expect.poll(() => param(page, 'precio')).toBe('hasta-10');
    await expectResults(page, expected);
});

test('sin resultados lo dice y "Quitar filtros" devuelve el catálogo entero', async () => {
    const everything = await onSale('TRUE');
    const text = 'ningun-vino-se-llama-asi';

    await search(page, text);
    await expect(
        page.getByRole('heading', { name: `Sin resultados con: “${text}”` }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Quitar filtros' }).click();

    await expect(page).toHaveURL(/\/productos$/);
    await expectResults(page, everything);
});
