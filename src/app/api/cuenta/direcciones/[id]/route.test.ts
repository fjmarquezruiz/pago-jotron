import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getSessionUserId = vi.fn();
vi.mock('@/lib/auth/session', () => ({ getSessionUserId: () => getSessionUserId() }));

const deactivateUserAddress = vi.fn();
vi.mock('@/lib/db/queries', () => ({
    deactivateUserAddress: (userId: number, id: number) => deactivateUserAddress(userId, id),
}));

import { DELETE } from './route';

/** Borra la dirección indicada. */
const call = (id: string) =>
    DELETE(new Request(`http://localhost/api/cuenta/direcciones/${id}`, { method: 'DELETE' }), {
        params: { id },
    });

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    getSessionUserId.mockReset().mockResolvedValue(12);
    deactivateUserAddress.mockReset().mockResolvedValue(true);
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    consoleError.mockRestore();
});

describe('DELETE /api/cuenta/direcciones/[id]', () => {
    it('da de baja la dirección de la cuenta de la sesión', async () => {
        const response = await call('3');

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ id: 3 });
        expect(deactivateUserAddress).toHaveBeenCalledWith(12, 3);
    });

    it('sin sesión responde 401 y no toca nada', async () => {
        getSessionUserId.mockResolvedValue(null);

        const response = await call('3');

        expect(response.status).toBe(401);
        expect(deactivateUserAddress).not.toHaveBeenCalled();
    });

    it.each(['abc', '0', '-1', '1.5', '99999999999'])('el id %s no es válido (400)', async (id) => {
        const response = await call(id);

        expect(response.status).toBe(400);
        expect(deactivateUserAddress).not.toHaveBeenCalled();
    });

    it('404 si no existe, es de otra cuenta o ya estaba eliminada', async () => {
        deactivateUserAddress.mockResolvedValue(false);

        expect((await call('3')).status).toBe(404);
    });

    it('500 si falla la base de datos', async () => {
        deactivateUserAddress.mockRejectedValue(new Error('boom'));

        expect((await call('3')).status).toBe(500);
    });
});
