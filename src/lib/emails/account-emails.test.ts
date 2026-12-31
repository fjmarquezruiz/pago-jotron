import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/db', () => ({ db: {} }));
const getUserEmail = vi.fn();
vi.mock('@/lib/db/account', () => ({
    getUserEmail: (_reader: unknown, id: number) => getUserEmail(id),
}));
const sendEmail = vi.fn();
vi.mock('./send', () => ({ sendEmail: (m: unknown) => sendEmail(m) }));

import { notifyAccessChanged, notifyPasswordChanged } from './account-emails';

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    getUserEmail.mockReset().mockResolvedValue('ana@x.es');
    sendEmail.mockReset().mockResolvedValue(true);
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => consoleError.mockRestore());

describe('notifyAccessChanged', () => {
    it.each([
        [{ role: { from: 'Cliente', to: 'Editor' } }, 'Tu rol ha cambiado', 'de Cliente a Editor'],
        [{ isActive: false }, 'Tu cuenta se ha desactivado', 'no puedes iniciar sesión'],
        [{ isActive: true }, 'Tu cuenta se ha reactivado', 'ya puedes iniciar sesión'],
    ] as const)('%j', async (notice, subject, text) => {
        await notifyAccessChanged(7, notice);
        expect(sendEmail).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'ana@x.es',
                subject,
                text: expect.stringContaining(text),
            }),
        );
    });

    it('a una cuenta eliminada no se le escribe', async () => {
        getUserEmail.mockResolvedValue('eliminado-7@invalid');
        await notifyAccessChanged(7, { isActive: true });
        expect(sendEmail).not.toHaveBeenCalled();
    });
});

describe('notifyPasswordChanged', () => {
    it('escribe al correo de la cuenta', async () => {
        await notifyPasswordChanged(7);
        expect(getUserEmail).toHaveBeenCalledWith(7);
        expect(sendEmail).toHaveBeenCalledWith(
            expect.objectContaining({ to: 'ana@x.es', subject: 'Tu contraseña ha cambiado' }),
        );
    });

    it('sin cuenta no envía nada', async () => {
        getUserEmail.mockResolvedValue(null);
        await notifyPasswordChanged(7);
        expect(sendEmail).not.toHaveBeenCalled();
    });

    it('si la BD falla, no lanza', async () => {
        getUserEmail.mockRejectedValue(new Error('BD caída'));
        await expect(notifyPasswordChanged(7)).resolves.toBeUndefined();
        expect(consoleError).toHaveBeenCalled();
    });
});
