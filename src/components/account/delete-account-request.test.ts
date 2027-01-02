import { describe, expect, it, vi } from 'vitest';
import { deleteAccountRequest } from './delete-account-request';

/** Simula la respuesta del servidor. */
const reply = (status: number, body: unknown) =>
    vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('deleteAccountRequest', () => {
    it('hace POST a la ruta de eliminar', async () => {
        const request = reply(200, { message: 'Cuenta eliminada' });
        expect(await deleteAccountRequest(request)).toEqual({ kind: 'deleted' });
        expect(request).toHaveBeenCalledWith('/api/cuenta/eliminar', { method: 'POST' });
    });

    it('409 devuelve el mensaje de la API', async () => {
        expect(await deleteAccountRequest(reply(409, { message: 'Hay un pedido' }))).toEqual({
            kind: 'rejected',
            message: 'Hay un pedido',
        });
    });

    it('cualquier otro fallo es un error', async () => {
        expect(await deleteAccountRequest(reply(500, {}))).toEqual({ kind: 'error' });
        expect(await deleteAccountRequest(vi.fn().mockRejectedValue(new Error('red')))).toEqual({
            kind: 'error',
        });
    });
});
