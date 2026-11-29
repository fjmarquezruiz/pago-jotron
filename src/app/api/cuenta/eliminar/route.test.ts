import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getSessionUserId = vi.fn();
vi.mock('@/lib/auth/session', () => ({ getSessionUserId: () => getSessionUserId() }));
const deleteOwnAccount = vi.fn();
vi.mock('@/lib/users/delete-account', () => ({
    deleteOwnAccount: (userId: number) => deleteOwnAccount(userId),
}));

import { POST } from './route';

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    getSessionUserId.mockReset().mockResolvedValue(12);
    deleteOwnAccount.mockReset().mockResolvedValue({ ok: true });
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => consoleError.mockRestore());

describe('POST /api/cuenta/eliminar', () => {
    it('elimina la cuenta de la sesión', async () => {
        const response = await POST();
        expect(response.status).toBe(200);
        expect(deleteOwnAccount).toHaveBeenCalledWith(12);
        expect(response.headers.get('Cache-Control')).toBe('no-store');
    });

    it('401 sin sesión, sin tocar nada', async () => {
        getSessionUserId.mockResolvedValue(null);
        expect((await POST()).status).toBe(401);
        expect(deleteOwnAccount).not.toHaveBeenCalled();
    });

    it('401 si la cuenta ya no existe', async () => {
        deleteOwnAccount.mockResolvedValue({ ok: false, code: 'not_found', message: 'x' });
        expect((await POST()).status).toBe(401);
    });

    it.each(['open_orders', 'last_admin'] as const)('409 con el mensaje (%s)', async (code) => {
        deleteOwnAccount.mockResolvedValue({ ok: false, code, message: 'No se puede' });
        const response = await POST();
        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({ message: 'No se puede' });
    });

    it('500 ante un fallo inesperado', async () => {
        deleteOwnAccount.mockRejectedValue(new Error('db'));
        expect((await POST()).status).toBe(500);
    });
});
