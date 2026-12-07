import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hashResetToken } from '@/lib/auth/reset-token';

const getUserByEmail = vi.fn();
vi.mock('@/lib/db/queries', () => ({
    getUserByEmail: (email: string) => getUserByEmail(email),
}));
const replaceResetToken = vi.fn();
vi.mock('@/lib/db/password-reset', () => ({
    replaceResetToken: (...a: unknown[]) => replaceResetToken(...a),
}));
const registerContactAttempt = vi.fn();
vi.mock('@/lib/db/contact', () => ({
    registerContactAttempt: (hash: string) => registerContactAttempt(hash),
}));
const sendEmail = vi.fn();
vi.mock('@/lib/emails/send', () => ({ sendEmail: (m: unknown) => sendEmail(m) }));

import { POST } from './route';

/** Llama a la ruta y adelanta el reloj hasta que se cumple la espera mínima. */
async function post(body: unknown) {
    const response = POST(
        new Request('http://atacante.example/api/auth/recuperar', {
            method: 'POST',
            body: JSON.stringify(body),
        }),
    );
    await vi.advanceTimersByTimeAsync(2000);
    return response;
}

beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv('NEXTAUTH_URL', 'https://tienda.example');
    getUserByEmail.mockReset().mockResolvedValue({ id: 7, isActive: true });
    replaceResetToken.mockReset();
    registerContactAttempt.mockReset().mockResolvedValue(1);
    sendEmail.mockReset().mockResolvedValue(true);
});
afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
});

describe('POST /api/auth/recuperar', () => {
    it('envía el enlace con la URL del entorno y guarda solo la huella', async () => {
        const response = await post({ email: ' Ana@Example.com ' });
        expect(response.status).toBe(200);
        const { to, text } = sendEmail.mock.calls[0][0];
        expect(to).toBe('ana@example.com');
        const token = /https:\/\/tienda\.example\/auth\/restablecer\?token=([\w-]+)/.exec(text)![1];
        expect(replaceResetToken.mock.calls[0].slice(0, 2)).toEqual([7, hashResetToken(token)]);
    });

    it.each([
        ['no existe', null],
        ['está desactivada', { id: 7, isActive: false }],
    ])('responde igual y no envía nada si la cuenta %s', async (_, user) => {
        getUserByEmail.mockResolvedValue(user);
        const response = await post({ email: 'ana@example.com' });
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ message: 'Revisa tu correo' });
        expect(sendEmail).not.toHaveBeenCalled();
        expect(replaceResetToken).not.toHaveBeenCalled();
    });

    it('400 con un correo que no es válido', async () => {
        expect((await post({ email: 'ana' })).status).toBe(400);
    });

    it('429 al pasar el cupo, sin buscar la cuenta', async () => {
        registerContactAttempt.mockResolvedValue(6);
        expect((await post({ email: 'ana@example.com' })).status).toBe(429);
        expect(getUserByEmail).not.toHaveBeenCalled();
    });
});
