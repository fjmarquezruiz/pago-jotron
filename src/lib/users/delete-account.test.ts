import { beforeEach, describe, expect, it, vi } from 'vitest';

const tx = { tx: true };
vi.mock('@/db', () => ({
    db: { transaction: (run: (tx: unknown) => Promise<unknown>) => run(tx) },
}));

const lockActiveAdminIds = vi.fn();
const lockUserAccess = vi.fn();
vi.mock('@/lib/db/admin-users', () => ({
    lockActiveAdminIds: (...a: unknown[]) => lockActiveAdminIds(...a),
    lockUserAccess: (...a: unknown[]) => lockUserAccess(...a),
}));
const getOpenOrder = vi.fn();
const anonymizeUser = vi.fn();
const getUserEmail = vi.fn();
const sendEmail = vi.fn();
vi.mock('@/lib/emails/send', () => ({ sendEmail: (m: unknown) => sendEmail(m) }));
vi.mock('@/lib/db/account', () => ({
    getOpenOrder: (...a: unknown[]) => getOpenOrder(...a),
    anonymizeUser: (...a: unknown[]) => anonymizeUser(...a),
    getUserEmail: (...a: unknown[]) => getUserEmail(...a),
}));
const deleteResetTokens = vi.fn();
vi.mock('@/lib/db/password-reset', () => ({
    deleteResetTokens: (...a: unknown[]) => deleteResetTokens(...a),
}));
const insertAuditLogQuery = vi.fn();
vi.mock('@/lib/db/queries', () => ({
    insertAuditLogQuery: (...a: unknown[]) => insertAuditLogQuery(...a),
}));

import { deleteOwnAccount, openOrdersMessage } from './delete-account';

beforeEach(() => {
    lockActiveAdminIds.mockReset().mockResolvedValue([1]);
    lockUserAccess.mockReset().mockResolvedValue({ id: 5, role: 'Cliente', isActive: true });
    getOpenOrder.mockReset().mockResolvedValue(null);
    anonymizeUser.mockReset();
    getUserEmail.mockReset().mockResolvedValue('ana@x.es');
    sendEmail.mockReset().mockResolvedValue(true);
    deleteResetTokens.mockReset();
    insertAuditLogQuery.mockReset();
});

describe('deleteOwnAccount', () => {
    it('desactiva la cuenta y lo anota, en la misma transacción', async () => {
        await expect(deleteOwnAccount(5)).resolves.toEqual({ ok: true });
        expect(getOpenOrder).toHaveBeenCalledWith(tx, 5);
        expect(anonymizeUser).toHaveBeenCalledWith(tx, 5);
        expect(deleteResetTokens).toHaveBeenCalledWith(tx, 5);
        expect(insertAuditLogQuery).toHaveBeenCalledWith(
            tx,
            expect.objectContaining({ userId: 5, action: 'Usuario USR-005: desactivada' }),
        );
    });

    it('avisa al correo que tenía, leído antes de anonimizar', async () => {
        const events: string[] = [];
        getUserEmail.mockImplementation(async () => (events.push('leer'), 'ana@x.es'));
        anonymizeUser.mockImplementation(async () => void events.push('anonimizar'));
        sendEmail.mockImplementation(async () => (events.push('correo'), false));
        // Aunque el envío falle (`false`), la cuenta queda eliminada.
        await expect(deleteOwnAccount(5)).resolves.toEqual({ ok: true });
        expect(events).toEqual(['leer', 'anonimizar', 'correo']);
        expect(sendEmail).toHaveBeenCalledWith(
            expect.objectContaining({ to: 'ana@x.es', subject: 'Tu cuenta se ha eliminado' }),
        );
    });

    it('rechaza con un pedido en curso y no toca nada', async () => {
        getOpenOrder.mockResolvedValue({ id: 4521, status: 'En proceso' });
        await expect(deleteOwnAccount(5)).resolves.toEqual({
            ok: false,
            code: 'open_orders',
            message:
                'No puedes eliminar tu cuenta mientras tengas pedidos en curso (pedido #PJ-4521, En proceso). Podrás hacerlo cuando se entreguen o se anulen.',
        });
        expect(anonymizeUser).not.toHaveBeenCalled();
        expect(insertAuditLogQuery).not.toHaveBeenCalled();
        expect(sendEmail).not.toHaveBeenCalled();
    });

    it('rechaza al último administrador (RNF6)', async () => {
        lockUserAccess.mockResolvedValue({ id: 1, role: 'Administrador', isActive: true });
        await expect(deleteOwnAccount(1)).resolves.toMatchObject({
            ok: false,
            code: 'last_admin',
        });
        expect(anonymizeUser).not.toHaveBeenCalled();
    });

    it('un administrador puede eliminarse si queda otro', async () => {
        lockActiveAdminIds.mockResolvedValue([1, 2]);
        lockUserAccess.mockResolvedValue({ id: 1, role: 'Administrador', isActive: true });
        await expect(deleteOwnAccount(1)).resolves.toEqual({ ok: true });
    });

    it('no_encontrada si no existe o ya estaba desactivada', async () => {
        lockUserAccess.mockResolvedValue(null);
        await expect(deleteOwnAccount(9)).resolves.toMatchObject({ code: 'not_found' });
        lockUserAccess.mockResolvedValue({ id: 5, role: 'Cliente', isActive: false });
        await expect(deleteOwnAccount(5)).resolves.toMatchObject({ code: 'not_found' });
    });
});

describe('openOrdersMessage', () => {
    it('lleva el número y el estado del pedido', () => {
        expect(openOrdersMessage({ id: 12, status: 'Enviado' })).toContain(
            '(pedido #PJ-12, Enviado)',
        );
    });
});
