import bcrypt from 'bcryptjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getSessionUserId = vi.fn();
vi.mock('@/lib/auth/session', () => ({ getSessionUserId: () => getSessionUserId() }));
const getUserPasswordHash = vi.fn();
const setUserPasswordHash = vi.fn();
vi.mock('@/lib/db/account', () => ({
    getUserPasswordHash: (id: number) => getUserPasswordHash(id),
    setUserPasswordHash: (id: number, hash: string) => setUserPasswordHash(id, hash),
}));
const notifyPasswordChanged = vi.fn();
vi.mock('@/lib/emails/account-emails', () => ({
    notifyPasswordChanged: (id: number) => notifyPasswordChanged(id),
}));

import { POST } from './route';

const URL = 'http://localhost/api/cuenta/contrasena';
/** Envía el cuerpo en crudo. */
const post = (body: string) => POST(new Request(URL, { method: 'POST', body }));
/** Envía el cuerpo como JSON. */
const postJson = (body: unknown) => post(JSON.stringify(body));
const valid = { currentPassword: 'Vieja123', newPassword: 'Nueva123!' };

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
    getSessionUserId.mockReset().mockResolvedValue(12);
    getUserPasswordHash.mockReset().mockResolvedValue(await bcrypt.hash('Vieja123', 4));
    setUserPasswordHash.mockReset().mockResolvedValue(undefined);
    notifyPasswordChanged.mockReset().mockResolvedValue(undefined);
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => consoleError.mockRestore());

describe('POST /api/cuenta/contrasena', () => {
    it('guarda el hash de la contraseña nueva, no la contraseña', async () => {
        const response = await postJson(valid);
        expect(response.status).toBe(200);
        const [id, hash] = setUserPasswordHash.mock.calls[0];
        expect(id).toBe(12);
        expect(hash).not.toBe('Nueva123!');
        expect(await bcrypt.compare('Nueva123!', hash)).toBe(true);
        expect(notifyPasswordChanged).toHaveBeenCalledWith(12);
    });

    it('400 si la actual no es correcta, sin guardar', async () => {
        const response = await postJson({ ...valid, currentPassword: 'Otra1234' });
        expect(response.status).toBe(400);
        expect((await response.json()).errors.currentPassword).toEqual([
            'La contraseña actual no es correcta',
        ]);
        expect(setUserPasswordHash).not.toHaveBeenCalled();
        expect(notifyPasswordChanged).not.toHaveBeenCalled();
    });

    it('400 si la nueva no cumple los requisitos', async () => {
        const response = await postJson({ ...valid, newPassword: 'corta' });
        expect(response.status).toBe(400);
        expect((await response.json()).errors.newPassword.length).toBeGreaterThan(0);
        expect(getUserPasswordHash).not.toHaveBeenCalled();
    });

    it('400 si el cuerpo no es JSON', async () => {
        expect((await post('{')).status).toBe(400);
    });

    it('401 sin sesión, antes de leer el cuerpo', async () => {
        getSessionUserId.mockResolvedValue(null);
        expect((await postJson(valid)).status).toBe(401);
        expect(setUserPasswordHash).not.toHaveBeenCalled();
    });

    it('401 si la cuenta ya no existe', async () => {
        getUserPasswordHash.mockResolvedValue(null);
        expect((await postJson(valid)).status).toBe(401);
    });

    it('500 ante un fallo inesperado', async () => {
        setUserPasswordHash.mockRejectedValue(new Error('db'));
        expect((await postJson(valid)).status).toBe(500);
        expect(notifyPasswordChanged).not.toHaveBeenCalled();
    });
});
