import { expect, test, type BrowserContext } from '@playwright/test';
import { ADMIN_USER, closeDb, newDevice, productVariant, signInWithApi, sql } from './support';

/**
 * Correos que recibe un cliente, de la bienvenida a la baja, y los avisos a la bodega y a las cuentas
 * cuyo acceso cambia. Usa una cuenta propia y la API de verdad; el correo cae en Mailpit. Los de tarjeta (Stripe) y el enlace de recuperación se prueban
 * en `checkout.spec.ts` y `recuperar.spec.ts`. Al terminar borra todo lo que crea.
 */
const MAILPIT = `${process.env.MAILPIT_URL ?? 'http://localhost:8025'}/api/v1`;
const EMAIL = `correos-${Date.now()}@example.com`;

/** Los números de pedido se repiten entre ejecuciones: solo cuentan los avisos de esta. */
let startedAt = 0;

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

/** Espera un aviso a la bodega con ese asunto (y ese texto) y comprueba que no está repetido. */
async function expectStaffMail(subject: string, text: string): Promise<void> {
    const url = `${MAILPIT}/search?query=${encodeURIComponent(`subject:"${subject}"`)}`;
    /** Busca el correo en Mailpit. */
    const find = async () => {
        const { messages } = (await (await fetch(url)).json()) as {
            messages: { ID: string; Created: string }[];
        };
        return messages.filter(({ Created }) => Date.parse(Created) >= startedAt);
    };
    await expect.poll(async () => (await find()).length, { message: subject }).toBe(1);
    const mail = await (await fetch(`${MAILPIT}/message/${(await find())[0].ID}`)).json();
    expect(mail.To[0].Address).not.toBe(EMAIL);
    expect(mail.Text).toContain(text);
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
    startedAt = Date.now();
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
    /** Intenta cambiar la contraseña y comprueba el código de respuesta. */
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
    await expectStaffMail(`Nuevo pedido ${orderNumber}`, `/admin/pedidos/`);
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
    await expectStaffMail(`devolver el dinero del pedido PJ-${paid}`, EMAIL);

    // El cliente cancela el suyo: también se entera la bodega.
    const own = await seedOrder('Pendiente de pago', 'Transferencia');
    await expectMails(async () => {
        const response = await customer.request.post(`/api/pedidos/${own}/cancelar`);
        expect(response.status(), await response.text()).toBe(200);
    }, `Pedido PJ-${own} anulado`);
    await expectStaffMail(`Pedido PJ-${own} cancelado por el cliente`, 'No hay que prepararlo');
});

test('stock: avisa cuando una compra deja pocas unidades', async () => {
    await sql('UPDATE product_variants SET stock = 12 WHERE variant_id = ?', [variant.variant_id]);
    const cart = await customer.request.put('/api/carrito', {
        data: { items: [{ variantId: variant.variant_id, quantity: 1 }] },
    });
    expect(cart.ok()).toBeTruthy();
    const [address] = await sql<{ address_id: number }>(
        'SELECT address_id FROM addresses WHERE user_id = ?',
        [userId],
    );
    const response = await customer.request.post('/api/checkout/pedido', {
        data: {
            paymentMethod: 'Transferencia',
            shippingTypeId: 1,
            shippingAddressId: address.address_id,
        },
    });
    if (response.status() === 400) return; // transferencia apagada: ver la prueba de arriba
    expect(response.status()).toBe(201);
    await expectStaffMail('Quedan pocas unidades', '11 en stock');
});

test('Administración cambia el rol y el estado de la cuenta', async () => {
    /** Prepara un cambio de acceso sobre el usuario de prueba. */
    const change = (data: object) => async () => {
        const response = await admin.request.patch(`/api/admin/usuarios/${userId}`, { data });
        expect(response.status(), await response.text()).toBe(200);
    };
    await expectMails(change({ role: 'Editor' }), 'Tu rol ha cambiado');
    expect(await lastText()).toContain('de Cliente a Editor');
    await expectMails(change({ role: 'Editor' })); // no cambia nada
    await expectMails(change({ isActive: false }), 'Tu cuenta se ha desactivado');
    await expectMails(change({ isActive: true, role: 'Cliente' }), 'Tu cuenta se ha reactivado');
});

test('cron: un solo resumen de los pedidos bloqueados', async () => {
    const secret = process.env.CRON_SECRET;
    test.skip(!secret, 'Falta CRON_SECRET en el entorno de la prueba');
    const ids = [
        await seedOrder('Enviado', 'Tarjeta'),
        await seedOrder('Confirmado', 'Transferencia'),
    ];
    await sql(
        'UPDATE orders SET status_updated_at = NOW() - INTERVAL 20 DAY WHERE order_id IN (?)',
        [ids],
    );
    const response = await admin.request.get('/api/cron/bloquear-pedidos', {
        headers: { Authorization: `Bearer ${secret}` },
    });
    expect(response.status()).toBe(200);
    await expectStaffMail('Pedidos bloqueados:', `PJ-${ids[0]}`);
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
