import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashResetToken } from '@/lib/auth/reset-token';

const consumeResetToken = vi.fn();
vi.mock('@/lib/db/password-reset', () => ({
    consumeResetToken: (...a: unknown[]) => consumeResetToken(...a),
}));
const notifyPasswordChanged = vi.fn();
vi.mock('@/lib/emails/account-emails', () => ({
    notifyPasswordChanged: (id: number) => notifyPasswordChanged(id),
}));

import { POST } from './route';

/** Envía el restablecimiento de contraseña. */
const post = (body: unknown) =>
    POST(
        new Request('http://localhost/api/auth/restablecer', {
            method: 'POST',
            body: JSON.stringify(body),
        }),
    );

beforeEach(() => {
    consumeResetToken.mockReset().mockResolvedValue(7);
    notifyPasswordChanged.mockReset().mockResolvedValue(undefined);
});

describe('POST /api/auth/restablecer', () => {
    it('gasta el enlace con el hash de la contraseña nueva', async () => {
        expect((await post({ token: 'abc', password: 'Nueva1234' })).status).toBe(200);
        const [tokenHash, passwordHash] = consumeResetToken.mock.calls[0];
        expect(tokenHash).toBe(hashResetToken('abc'));
        expect(await bcrypt.compare('Nueva1234', passwordHash)).toBe(true);
        expect(notifyPasswordChanged).toHaveBeenCalledWith(7);
    });

    it('410 si el enlace ya no sirve', async () => {
        consumeResetToken.mockResolvedValue(null);
        expect((await post({ token: 'abc', password: 'Nueva1234' })).status).toBe(410);
        expect(notifyPasswordChanged).not.toHaveBeenCalled();
    });

    it.each(['Corta1', 'sinmayuscula1', 'SINMINUSCULA1', 'SinNumeros'])(
        '400 con una contraseña que no cumple los requisitos (%s)',
        async (password) => {
            expect((await post({ token: 'abc', password })).status).toBe(400);
            expect(consumeResetToken).not.toHaveBeenCalled();
        },
    );
});
