import { beforeEach, describe, expect, it, vi } from 'vitest';

const getUserByEmail = vi.fn();
const createUser = vi.fn();
vi.mock('@/lib/db/queries', () => ({
    getUserByEmail: (email: string) => getUserByEmail(email),
    createUser: (data: unknown) => createUser(data),
}));
const sendEmail = vi.fn();
vi.mock('@/lib/emails/send', () => ({ sendEmail: (m: unknown) => sendEmail(m) }));
vi.mock('bcryptjs', () => ({ default: { hash: async () => 'huella' } }));

import { POST } from './route';

const valid = {
    email: ' Ana@Example.com ',
    password: 'Secreta-2026!',
    birthDate: '1990-05-10',
    acceptPrivacy: true,
};

/** Envía el formulario de registro. */
const post = (body: unknown) =>
    POST(
        new Request('http://localhost/api/auth/registro', {
            method: 'POST',
            body: JSON.stringify(body),
        }),
    );

beforeEach(() => {
    getUserByEmail.mockReset().mockResolvedValue(null);
    createUser.mockReset().mockResolvedValue(7);
    sendEmail.mockReset().mockResolvedValue(true);
});

describe('POST /api/auth/registro', () => {
    it('crea la cuenta y envía la bienvenida a su correo', async () => {
        expect((await post(valid)).status).toBe(201);
        expect(sendEmail).toHaveBeenCalledTimes(1);
        expect(sendEmail).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'ana@example.com',
                subject: 'Te damos la bienvenida a Pago de Jotrón',
            }),
        );
    });

    it('201 aunque el correo no se pueda enviar', async () => {
        sendEmail.mockResolvedValue(false);
        const response = await post(valid);
        expect(response.status).toBe(201);
        expect(await response.json()).toMatchObject({ id: 7 });
    });

    it('409 sin enviar nada si la cuenta ya existe', async () => {
        getUserByEmail.mockResolvedValue({ id: 7 });
        expect((await post(valid)).status).toBe(409);
        expect(sendEmail).not.toHaveBeenCalled();
    });

    it('409 sin enviar nada si otra petición la crea a la vez', async () => {
        createUser.mockRejectedValue({ cause: { code: 'ER_DUP_ENTRY' } });
        expect((await post(valid)).status).toBe(409);
        expect(sendEmail).not.toHaveBeenCalled();
    });

    it('400 sin enviar nada con datos no válidos', async () => {
        expect((await post({ ...valid, email: 'ana' })).status).toBe(400);
        expect(sendEmail).not.toHaveBeenCalled();
    });
});
