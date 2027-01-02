import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getOrderEmailData = vi.fn();
const getCartLines = vi.fn();
vi.mock('@/lib/db/queries', () => ({
    getOrderEmailData: (...a: unknown[]) => getOrderEmailData(...a),
    getCartLines: (...a: unknown[]) => getCartLines(...a),
}));
const sendEmail = vi.fn();
vi.mock('./send', () => ({ sendEmail: (m: unknown) => sendEmail(m) }));

import {
    notifyStaffBlockedOrders,
    notifyStaffLowStock,
    notifyStaffNewOrder,
    notifyStaffOrderCancelled,
    notifyStaffPaymentIssue,
    notifyStaffPendingRefund,
} from './staff-emails';

const order = {
    orderId: 12,
    email: 'ana@x.es',
    name: 'Ana',
    total: '33.45',
    shippingCost: '4.95',
    pickup: false,
    paymentMethod: 'Tarjeta',
    createdAt: '2026-11-01 10:00:00',
    lines: [{ name: 'Vino', vintage: null, quantity: 1, unitPrice: '28.50' }],
};
/** El único correo enviado. */
const sent = () => {
    expect(sendEmail).toHaveBeenCalledTimes(1);
    return sendEmail.mock.calls[0][0] as { to: string; subject: string; text: string };
};
let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    vi.stubEnv('CONTACT_TO', 'contacto@x.es');
    vi.stubEnv('ORDERS_TO', 'pedidos@x.es');
    vi.stubEnv('STOCK_TO', 'stock@x.es');
    vi.stubEnv('NEXTAUTH_URL', 'https://tienda.example');
    getOrderEmailData.mockReset().mockResolvedValue(order);
    getCartLines.mockReset().mockResolvedValue([]);
    sendEmail.mockReset().mockResolvedValue(true);
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
    consoleError.mockRestore();
    vi.unstubAllEnvs();
});

describe('avisos de pedidos', () => {
    it('pedido nuevo: al buzón de pedidos, con el enlace al panel', async () => {
        await notifyStaffNewOrder(12);
        const { to, subject, text } = sent();
        expect(to).toBe('pedidos@x.es');
        expect(subject).toBe('Nuevo pedido PJ-12');
        for (const part of [
            'Pago con tarjeta',
            'Envío a domicilio',
            '33,45',
            'https://tienda.example/admin/pedidos/12',
        ])
            expect(text).toContain(part);
    });

    it('pedido nuevo por transferencia y de recogida: avisa de que aún no está cobrado', async () => {
        getOrderEmailData.mockResolvedValue({
            ...order,
            paymentMethod: 'Transferencia',
            pickup: true,
        });
        await notifyStaffNewOrder(12);
        expect(sent().text).toContain('no lo prepares hasta confirmar el cobro');
        expect(sent().text).toContain('Se recoge en la bodega');
    });

    it('cancelado por el cliente', async () => {
        await notifyStaffOrderCancelled(12);
        expect(sent().subject).toBe('Pedido PJ-12 cancelado por el cliente');
    });

    it.each([
        ['card', 'panel de Stripe'],
        ['transfer', 'IBAN'],
    ] as const)('devolución pendiente (%s): dice cómo hacerla y a quién', async (kind, how) => {
        await notifyStaffPendingRefund(12, kind);
        expect(sent().subject).toBe('URGENTE: devolver el dinero del pedido PJ-12');
        expect(sent().text).toContain(how);
        expect(sent().text).toContain('ana@x.es');
    });

    it.each(['unknown', 'not_undone'] as const)(
        'cobro por revisar (%s): no depende de la BD',
        async (issue) => {
            getOrderEmailData.mockRejectedValue(new Error('BD caída'));
            await notifyStaffPaymentIssue(12, 'pi_1', issue);
            expect(sent().subject).toBe('URGENTE: revisar el cobro del pedido PJ-12');
            expect(sent().text).toContain('pi_1');
        },
    );

    it('bloqueados: un solo correo con todos y con los que fallaron', async () => {
        await notifyStaffBlockedOrders({ blocked: [3, 9], failed: [8] });
        expect(sent().subject).toBe('Pedidos bloqueados: 2');
        expect(sent().text).toContain('PJ-3, PJ-9');
        expect(sent().text).toContain('PJ-8');
    });

    it('sin bloqueados ni fallos no envía nada', async () => {
        await notifyStaffBlockedOrders({ blocked: [], failed: [] });
        expect(sendEmail).not.toHaveBeenCalled();
    });
});

describe('notifyStaffLowStock', () => {
    /** Línea de stock de prueba. */
    const line = (variantId: number, stock: number) => ({
        variantId,
        name: `Vino ${variantId}`,
        vintage: 2020,
        format: 'Botella',
        stock,
    });

    it('avisa solo de las que cruzan el límite o se agotan', async () => {
        getCartLines.mockResolvedValue([line(1, 11), line(2, 9), line(3, 0), line(4, 12)]);
        await notifyStaffLowStock([
            { variantId: 1, quantity: 1 }, // 12 → 11: cruza
            { variantId: 2, quantity: 2 }, // 11 → 9: ya se avisó
            { variantId: 3, quantity: 5 }, // 5 → 0: se agota
            { variantId: 4, quantity: 3 }, // 15 → 12: aún no
        ]);
        const { to, text } = sent();
        expect(to).toBe('stock@x.es');
        expect(text).toContain('Vino 1 2020 (Botella): 11 en stock');
        expect(text).toContain('Vino 3 2020 (Botella): agotado');
        expect(text).not.toContain('Vino 2');
        expect(text).not.toContain('Vino 4');
    });

    it('si ninguna lo cruza no envía nada', async () => {
        getCartLines.mockResolvedValue([line(4, 40)]);
        await notifyStaffLowStock([{ variantId: 4, quantity: 1 }]);
        expect(sendEmail).not.toHaveBeenCalled();
    });
});

describe('buzones y fallos', () => {
    it('sin buzón propio usa el de contacto', async () => {
        vi.stubEnv('ORDERS_TO', ' ');
        await notifyStaffNewOrder(12);
        expect(sent().to).toBe('contacto@x.es');
    });

    it('sin ningún buzón lo deja en el log', async () => {
        vi.stubEnv('ORDERS_TO', '');
        vi.stubEnv('CONTACT_TO', '');
        await notifyStaffNewOrder(12);
        expect(sendEmail).not.toHaveBeenCalled();
        expect(consoleError).toHaveBeenCalled();
    });

    it('sin NEXTAUTH_URL se envía sin enlace', async () => {
        vi.stubEnv('NEXTAUTH_URL', '');
        await notifyStaffNewOrder(12);
        expect(sent().text).not.toContain('Ver el pedido');
    });

    it('si la BD falla, no lanza', async () => {
        getOrderEmailData.mockRejectedValue(new Error('BD caída'));
        await expect(notifyStaffNewOrder(12)).resolves.toBeUndefined();
        expect(consoleError).toHaveBeenCalled();
    });
});
