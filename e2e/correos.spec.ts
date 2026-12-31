import { expect, test, type BrowserContext } from '@playwright/test';
import { ADMIN_USER, closeDb, newDevice, productVariant, signInWithApi, sql } from './support';

/**
 * Correos que recibe un cliente, de la bienvenida a la baja. Usa una cuenta propia y la API de verdad; el correo cae en Mailpit. Los de tarjeta (Stripe) y el enlace de recuperación se prueban
 * en `checkout.spec.ts` y `recuperar.spec.ts`. Al terminar borra todo lo que crea.
 */
const MAILPIT = `${process.env.MAILPIT_URL ?? 'http://localhost:8025'}/api/v1`;
const EMAIL = `correos-${Date.now()}@example.com`;

let userId = 0;
let variant: Awaited<ReturnType<typeof productVariant>>;
let lastAuditId = 0;
let series: { year: number; last_number: number }[] = [];
let customer: BrowserContext;
let admin: BrowserContext;

/** Asuntos recibidos por la cuenta, del más antiguo al más reciente. */
async function subjects(): Promise<string[]> {
    const url = `${MAILPIT}/search?limit=100&query=${encodeURIComponent(`to:${EMAIL}`)}`;
    const { messages } = (await (await fetch(url)).json()) as { messages: { Subject: string }[] };
    return messages.map(({ Subject }) => Subject).reverse();
}

/** Texto del último correo; comprueba que lleva también HTML. */
async function lastText(): Promise<string> {
    const url = `${MAILPIT}/search?limit=1&query=${encodeURIComponent(`to:${EMAIL}`)}`;
    const { messages } = (await (await fetch(url)).json()) as { messages: { ID: string }[] };
    const mail = await (await fetch(`${MAILPIT}/message/${messages[0].ID}`)).json();
    expect(mail.HTML).toContain('<html lang="es">');
    return mail.Text;
}

/** Hace algo y comprueba que llegan exactamente esos correos (ninguno, si no se pasan). */
async function expectMails(action: () => Promise<void>, ...expected: string[]): Promise<void> {
    const before = await subjects();
    await action();
    await expect.poll(subjects).toEqual([...before, ...expected]);
}

/** Inserta un pedido de la cuenta; sin PaymentIntent, así que no toca Stripe. */
async function seedOrder(status: string, method: string, pickup = false): Promise<number> {
    const [address] = await sql<{ address_id: number }>(
        'SELECT address_id FROM addresses WHERE user_id = ?',
        [userId],
    );
    const result = (await sql(
        `INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method,
             shipping_type_id, shipping_cost, total, status_id)
         SELECT ?, ?, ?, ?, 1, 4.95, ?, status_id FROM order_statuses WHERE name = ?`,
        [
            userId,
            pickup ? null : address.address_id,
            address.address_id,
            method,
            (Number(variant.price) + 4.95).toFixed(2),
            status,
        ],
    )) as unknown as { insertId: number };
    await sql(
        `INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
         VALUES (?, ?, 1, ?, 21)`,
        [result.insertId, variant.variant_id, variant.price],
    );
    return Number(result.insertId);
}

/** Administración cambia el estado de un pedido. */
async function move(orderId: number, status: string): Promise<void> {
    const [{ id }] = await sql<{ id: number }>(
        'SELECT MIN(cancellation_type_id) AS id FROM cancellation_types',
    );
    const response = await admin.request.patch(`/api/admin/pedidos/${orderId}/estado`, {
        data: { status, ...(status === 'Anulado' && { cancellationTypeId: id }) },
    });
    expect(response.status(), await response.text()).toBe(200);
}

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser }) => {
    variant = await productVariant();
    const [{ id }] = await sql<{ id: number }>(
        'SELECT COALESCE(MAX(audit_log_id), 0) AS id FROM audit_logs',
    );
    lastAuditId = Number(id);
    series = await sql('SELECT year, last_number FROM invoice_series');
    customer = await newDevice(browser);
    admin = await newDevice(browser);
    await signInWithApi(admin, ADMIN_USER);
});

test.afterAll(async () => {
    await customer.close();
    await admin.close();
    if (userId) {
        await sql(
            'DELETE FROM invoices WHERE order_id IN (SELECT order_id FROM orders WHERE user_id = ?)',
            [userId],
        );
        await sql('DELETE FROM orders WHERE user_id = ?', [userId]);
        await sql('DELETE FROM addresses WHERE user_id = ?', [userId]);
        await sql('DELETE FROM audit_logs WHERE audit_log_id > ?', [lastAuditId]);
        await sql('DELETE FROM users WHERE user_id = ?', [userId]);
        await sql('DELETE FROM invoice_series');
        for (const { year, last_number } of series)
            await sql('INSERT INTO invoice_series (year, last_number) VALUES (?, ?)', [
                year,
                last_number,
            ]);
        await sql('UPDATE product_variants SET stock = ? WHERE variant_id = ?', [
            variant.stock,
            variant.variant_id,
        ]);
    }
    await closeDb();
});

test('cuenta: bienvenida y contraseña cambiada', async () => {
    await expectMails(async () => {
        const response = await customer.request.post('/api/auth/registro', {
            data: {
                email: EMAIL,
                password: 'Antigua123',
                birthDate: '1990-01-01',
                acceptPrivacy: true,
            },
        });
        expect(response.status()).toBe(201);
        userId = (await response.json()).id;
    }, 'Te damos la bienvenida a Pago de Jotrón');

    await signInWithApi(customer, { email: EMAIL, password: 'Antigua123' });
    const change = async (currentPassword: string, status: number) => {
        const response = await customer.request.post('/api/cuenta/contrasena', {
            data: { currentPassword, newPassword: 'Nueva1234' },
        });
        expect(response.status()).toBe(status);
    };
    await expectMails(() => change('Equivocada1', 400));
    await expectMails(() => change('Antigua123', 200), 'Tu contraseña ha cambiado');
    expect(await lastText()).not.toContain('Nueva1234');
});

test('pedido por transferencia: datos para pagar', async () => {
    const address = (await sql(
        `INSERT INTO addresses (user_id, phone, street_type, street_name, number, postal_code,
             city, province, recipient_name)
         VALUES (?, '600123456', 'Calle', 'Larios', '12', '28014', 'Madrid', 'Madrid', 'Ana')`,
        [userId],
    )) as unknown as { insertId: number };
    const cart = await customer.request.put('/api/carrito', {
        data: { items: [{ variantId: variant.variant_id, quantity: 1 }] },
    });
    expect(cart.ok()).toBeTruthy();
    const before = await subjects();
    const response = await customer.request.post('/api/checkout/pedido', {
        data: {
            paymentMethod: 'Transferencia',
            shippingTypeId: 1,
            shippingAddressId: Number(address.insertId),
        },
    });
    // Sin `skip`: en modo serie se saltaría también el resto del recorrido.
    if (response.status() === 400) {
        test.info().annotations.push({
            type: 'sin probar',
            description: 'El servidor no ofrece la transferencia (BANK_TRANSFER_ENABLED)',
        });
        return;
    }
    expect(response.status()).toBe(201);
    const { orderNumber } = await response.json();
    await expect.poll(subjects).toEqual([...before, `Pedido ${orderNumber} pendiente de pago`]);
    const text = await lastText();
    expect(text).toContain(`Concepto: ${orderNumber}`);
    expect(text).toContain('Importe: ');
});

test('pedido a domicilio: transferencia recibida, enviado y entregado', async () => {
    const id = await seedOrder('Pendiente de pago', 'Transferencia');
    await expectMails(() => move(id, 'Confirmado'), `Transferencia recibida: pedido PJ-${id}`);
    await expectMails(async () => {
        await move(id, 'En proceso');
        await move(id, 'Preparado');
        await move(id, 'Enviado');
    }, `Pedido PJ-${id} enviado`);
    await expectMails(() => move(id, 'Entregado'), `Pedido PJ-${id} entregado`);
    expect(await lastText()).toContain('factura');
});

test('pedido de recogida: avisa al estar preparado, no al pasar a Enviado', async () => {
    const id = await seedOrder('En proceso', 'Tarjeta', true);
    await expectMails(() => move(id, 'Preparado'), `Pedido PJ-${id} listo para recoger`);
    expect(await lastText()).toContain('Camino de los Montes, km 5');
    await expectMails(async () => {
        await move(id, 'Enviado');
        await move(id, 'Entregado');
    }, `Pedido PJ-${id} entregado`);
});

test('pedido anulado: el texto depende de si se había cobrado', async () => {
    const unpaid = await seedOrder('Pendiente de pago', 'Transferencia');
    await expectMails(() => move(unpaid, 'Anulado'), `Pedido PJ-${unpaid} anulado`);
    expect(await lastText()).toContain('No se ha hecho ningún cargo');

    const paid = await seedOrder('Confirmado', 'Transferencia');
    await expectMails(() => move(paid, 'Anulado'), `Pedido PJ-${paid} anulado`);
    expect(await lastText()).toContain('Recibimos tu transferencia');
});

test('cuenta eliminada: avisa al correo que tenía', async () => {
    // Con un pedido en curso no hay baja: se cierran los que dejaron las pruebas anteriores.
    await sql(
        `UPDATE orders SET status_id = (SELECT status_id FROM order_statuses WHERE name = 'Anulado')
         WHERE user_id = ? AND status_id NOT IN
             (SELECT status_id FROM order_statuses WHERE name = 'Entregado')`,
        [userId],
    );
    await expectMails(async () => {
        const response = await customer.request.post('/api/cuenta/eliminar');
        expect(response.status(), await response.text()).toBe(200);
    }, 'Tu cuenta se ha eliminado');
});
