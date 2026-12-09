import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import {
    ADMIN_USER,
    EDITOR_USER,
    TEST_USER_ID,
    closeDb,
    newDevice,
    productVariant,
    signInWithApi,
    sql,
} from './support';

/**
 * Panel de administración (RF1, RF12, RNF3): lo que cada rol puede hacer, el registro de actividad
 * y el último administrador. Cada prueba parte de un pedido Confirmado propio, insertado en la BD
 * sin PaymentIntent (no se toca Stripe), y al terminar deja la BD como estaba.
 */

const LAST_ADMIN_MESSAGE = 'Siempre debe quedar al menos un administrador';

let context: BrowserContext;
let page: Page;
let adminId: number;
let orderId: number;
let addressId: number;
let lastAuditId: number;
/** Otros administradores activos que hubiera en la BD (en el seed, ninguno). */
let otherAdmins: number[];

/** Inserta una dirección y un pedido Confirmado del cliente de prueba. */
async function seedOrder(): Promise<void> {
    const address = (await sql(
        `INSERT INTO addresses (user_id, phone, street_type, street_name, number, postal_code,
             city, province, recipient_name)
         VALUES (?, '600123456', 'Calle', 'Larios', '12', '28014', 'Madrid', 'Madrid', 'Cliente Demo')`,
        [TEST_USER_ID],
    )) as unknown as { insertId: number };
    addressId = Number(address.insertId);

    const { variant_id, price } = await productVariant();
    const order = (await sql(
        `INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method,
             shipping_type_id, shipping_cost, total, status_id)
         SELECT ?, ?, ?, 'Tarjeta', 1, 4.95, ?, status_id FROM order_statuses WHERE name = 'Confirmado'`,
        [TEST_USER_ID, addressId, addressId, (Number(price) + 4.95).toFixed(2)],
    )) as unknown as { insertId: number };
    orderId = Number(order.insertId);
    await sql(
        `INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
         VALUES (?, ?, 1, ?, 21)`,
        [orderId, variant_id, price],
    );
}

/** Nombre del estado en que está el pedido de la prueba. */
async function orderStatus(): Promise<string> {
    const [{ name }] = await sql<{ name: string }>(
        `SELECT s.name FROM orders o JOIN order_statuses s ON s.status_id = o.status_id
         WHERE o.order_id = ?`,
        [orderId],
    );
    return name;
}

/** Rol y estado de una cuenta. */
async function access(userId: number): Promise<{ role: string; is_active: number }> {
    const [row] = await sql<{ role: string; is_active: number }>(
        'SELECT role, is_active FROM users WHERE user_id = ?',
        [userId],
    );
    return row;
}

/** Los asientos de auditoría escritos durante la prueba. */
const newAuditLogs = () =>
    sql<{ user_id: number; action: string }>(
        'SELECT user_id, action FROM audit_logs WHERE audit_log_id > ?',
        [lastAuditId],
    );

test.beforeAll(async () => {
    const [admin] = await sql<{ user_id: number }>('SELECT user_id FROM users WHERE email = ?', [
        ADMIN_USER.email,
    ]);
    adminId = admin.user_id;
});

test.beforeEach(async ({ browser }) => {
    const [{ id }] = await sql<{ id: number }>(
        'SELECT COALESCE(MAX(audit_log_id), 0) AS id FROM audit_logs',
    );
    lastAuditId = Number(id);
    otherAdmins = [];
    await seedOrder();
    context = await newDevice(browser);
    page = await context.newPage();
});

test.afterEach(async () => {
    await context.close();
    await sql('DELETE FROM orders WHERE order_id = ?', [orderId]); // las líneas caen en cascada
    await sql('DELETE FROM addresses WHERE address_id = ?', [addressId]);
    await sql('DELETE FROM audit_logs WHERE audit_log_id > ?', [lastAuditId]);
    // Por si una prueba fallida llegó a cambiar alguna cuenta.
    await sql("UPDATE users SET role = 'Administrador', is_active = TRUE WHERE user_id = ?", [
        adminId,
    ]);
    await sql('UPDATE users SET is_active = TRUE WHERE user_id = ?', [TEST_USER_ID]);
    if (otherAdmins.length)
        await sql('UPDATE users SET is_active = TRUE WHERE user_id IN (?)', [otherAdmins]);
    for (const table of ['orders', 'addresses']) {
        const [{ n }] = await sql<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`);
        if (Number(n) === 0) await sql(`ALTER TABLE ${table} AUTO_INCREMENT = 1`);
    }
});

test.afterAll(async () => {
    await closeDb();
});

test('el Editor entra al catálogo, pero no a Pedidos, Usuarios ni el registro de actividad', async () => {
    await signInWithApi(context, EDITOR_USER);

    await page.goto('/admin/productos');
    await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible();

    for (const path of [
        '/admin/pedidos',
        `/admin/pedidos/${orderId}`,
        '/admin/usuarios',
        `/admin/usuarios/${TEST_USER_ID}`,
        '/admin/auditoria',
    ]) {
        await page.goto(path);
        await expect(page, path).toHaveURL(/\/acceso-denegado$/);
        await expect(page.getByRole('heading', { name: 'Acceso denegado' }), path).toBeVisible();
    }
});

test('la API de pedidos y usuarios responde 403 al Editor y no cambia nada', async () => {
    await signInWithApi(context, EDITOR_USER);

    const responses = [
        await context.request.patch(`/api/admin/pedidos/${orderId}/estado`, {
            data: { status: 'En proceso' },
        }),
        await context.request.get(`/api/admin/pedidos/${orderId}/factura`),
        await context.request.patch(`/api/admin/usuarios/${TEST_USER_ID}`, {
            data: { isActive: false },
        }),
    ];

    for (const response of responses) expect(response.status(), response.url()).toBe(403);
    expect(await orderStatus()).toBe('Confirmado');
    expect(await access(TEST_USER_ID)).toMatchObject({ is_active: 1 });
    expect(await newAuditLogs()).toHaveLength(0);
});

test('el Administrador cambia el estado de un pedido y queda en el registro de actividad', async () => {
    await signInWithApi(context, ADMIN_USER);
    await page.goto(`/admin/pedidos/${orderId}`);

    const dialog = page.getByRole('alertdialog');
    // El botón sale en la cabecera y en el pie. El clic puede llegar antes de que React esté listo.
    await expect(async () => {
        await page.getByRole('button', { name: 'Pasar a En proceso' }).first().click();
        await expect(dialog).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    await dialog.getByRole('button', { name: 'Cambiar estado' }).click();
    await expect(page.getByText('Estado del pedido actualizado')).toBeVisible();
    expect(await orderStatus()).toBe('En proceso');

    const action = `Pedido PJ-${orderId}: Confirmado → En proceso`;
    expect(await newAuditLogs()).toEqual([{ user_id: adminId, action }]);

    await page.goto(`/admin/auditoria?q=PJ-${orderId}`);
    const row = page.getByRole('row').filter({ hasText: action }).first();
    // Qué, quién y cuándo.
    await expect(row).toContainText(`lo cambia Administrador (cuenta ${adminId})`);
    await expect(row).toContainText(/\d{1,2} \w{3,4}, \d{2}:\d{2}/);
});

test('no deja desactivar ni degradar al último administrador', async () => {
    // Que `admin@jotron.com` sea el único activo; `afterEach` reactiva a los demás.
    const others = await sql<{ user_id: number }>(
        "SELECT user_id FROM users WHERE role = 'Administrador' AND is_active AND user_id <> ?",
        [adminId],
    );
    otherAdmins = others.map(({ user_id }) => user_id);
    if (otherAdmins.length)
        await sql('UPDATE users SET is_active = FALSE WHERE user_id IN (?)', [otherAdmins]);

    await signInWithApi(context, ADMIN_USER);
    await page.goto(`/admin/usuarios/${adminId}`);

    const dialog = page.getByRole('alertdialog');
    const status = page.getByRole('switch', { name: 'Estado' });
    await expect(async () => {
        await status.click();
        await expect(dialog).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    await expect(dialog).toContainText(LAST_ADMIN_MESSAGE);
    await dialog.getByRole('button', { name: 'Entendido' }).click();
    await expect(status).toBeChecked();

    await page.getByRole('button', { name: 'Cambiar rol' }).click();
    await page.getByRole('menuitem', { name: 'Editor' }).click();
    await expect(dialog).toContainText(LAST_ADMIN_MESSAGE);
    await dialog.getByRole('button', { name: 'Entendido' }).click();

    // Y el servidor lo rechaza aunque la petición no salga de la ficha (RNF3).
    for (const data of [{ isActive: false }, { role: 'Editor' }, { role: 'Cliente' }]) {
        const response = await context.request.patch(`/api/admin/usuarios/${adminId}`, { data });
        expect(response.status(), JSON.stringify(data)).toBe(409);
        expect((await response.json()).message).toBe(LAST_ADMIN_MESSAGE);
    }
    expect(await access(adminId)).toEqual({ role: 'Administrador', is_active: 1 });
    expect(await newAuditLogs()).toHaveLength(0);
});
