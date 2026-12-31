import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getOrderEmailData = vi.fn();
vi.mock('@/lib/db/queries', () => ({
    getOrderEmailData: (...a: unknown[]) => getOrderEmailData(...a),
}));
const sendEmail = vi.fn();
vi.mock('./send', () => ({ sendEmail: (...a: unknown[]) => sendEmail(...a) }));

import {
    notifyOrderCancelled,
    notifyOrderConfirmed,
    notifyOrderDelivered,
    notifyOrderPrepared,
    notifyOrderShipped,
    notifyTransferPending,
    notifyTransferReceived,
} from './order-emails';

const order = {
    orderId: 12,
    email: 'ana@x.es',
    name: 'Ana',
    total: '33.45',
    shippingCost: '4.95',
    paymentMethod: 'Tarjeta',
    createdAt: '2026-11-01 10:00:00',
    lines: [{ name: 'Vino', vintage: null, quantity: 1, unitPrice: '28.50' }],
};
let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    getOrderEmailData.mockReset().mockResolvedValue(order);
    sendEmail.mockReset().mockResolvedValue(true);
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
    consoleError.mockRestore();
    vi.unstubAllEnvs();
});

describe('avisos de pedido', () => {
    it('confirmado: escribe al correo de la cuenta', async () => {
        await notifyOrderConfirmed(12);
        expect(getOrderEmailData).toHaveBeenCalledWith(12);
        expect(sendEmail).toHaveBeenCalledWith(
            expect.objectContaining({ to: 'ana@x.es', subject: 'Pedido PJ-12 confirmado' }),
        );
    });

    it('transferencia recibida', async () => {
        await notifyTransferReceived(12);
        expect(sendEmail).toHaveBeenCalledWith(
            expect.objectContaining({ subject: 'Transferencia recibida: pedido PJ-12' }),
        );
    });

    it('transferencia pendiente: lleva los datos bancarios del entorno', async () => {
        vi.stubEnv('BANK_TRANSFER_ENABLED', 'true');
        vi.stubEnv('BANK_TRANSFER_HOLDER', 'Titular de prueba');
        vi.stubEnv('BANK_TRANSFER_IBAN', 'ES00 0000');
        await notifyTransferPending(12);
        const { subject, text } = sendEmail.mock.calls[0][0];
        expect(subject).toBe('Pedido PJ-12 pendiente de pago');
        expect(text).toContain('IBAN: ES00 0000');
    });

    it('a domicilio avisa al enviar, no al preparar', async () => {
        await notifyOrderPrepared(12);
        expect(sendEmail).not.toHaveBeenCalled();
        await notifyOrderShipped(12);
        expect(sendEmail.mock.calls[0][0].subject).toBe('Pedido PJ-12 enviado');
    });

    it('con recogida avisa al preparar, no al enviar', async () => {
        getOrderEmailData.mockResolvedValue({ ...order, pickup: true });
        await notifyOrderShipped(12);
        expect(sendEmail).not.toHaveBeenCalled();
        await notifyOrderPrepared(12);
        expect(sendEmail.mock.calls[0][0].subject).toBe('Pedido PJ-12 listo para recoger');
    });

    it('entregado', async () => {
        await notifyOrderDelivered(12);
        expect(sendEmail.mock.calls[0][0].subject).toBe('Pedido PJ-12 entregado');
    });

    it('anulado: pasa el resultado del reembolso al texto', async () => {
        await notifyOrderCancelled(12, 'failed');
        expect(sendEmail.mock.calls[0][0].text).toContain('Estamos tramitando la devolución');
    });

    it('un pedido que no existe no envía nada ni lanza', async () => {
        getOrderEmailData.mockResolvedValue(null);
        await expect(notifyOrderConfirmed(99)).resolves.toBeUndefined();
        expect(sendEmail).not.toHaveBeenCalled();
        expect(consoleError).toHaveBeenCalled();
    });

    it('si la BD falla al leer el pedido, no lanza (el pedido no se toca)', async () => {
        getOrderEmailData.mockRejectedValue(new Error('BD caída'));
        await expect(notifyOrderCancelled(12, 'none')).resolves.toBeUndefined();
        expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('12'), expect.any(Error));
    });

    it('si el envío falla, tampoco lanza', async () => {
        sendEmail.mockRejectedValue(new Error('boom'));
        await expect(notifyOrderConfirmed(12)).resolves.toBeUndefined();
    });
});
