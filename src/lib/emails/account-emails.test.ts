import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/db', () => ({ db: {} }));
const getUserEmail = vi.fn();
vi.mock('@/lib/db/account', () => ({
    getUserEmail: (_reader: unknown, id: number) => getUserEmail(id),
}));
const sendEmail = vi.fn();
vi.mock('./send', () => ({ sendEmail: (m: unknown) => sendEmail(m) }));

import { notifyPasswordChanged } from './account-emails';

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    getUserEmail.mockReset().mockResolvedValue('ana@x.es');
    sendEmail.mockReset().mockResolvedValue(true);
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => consoleError.mockRestore());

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
