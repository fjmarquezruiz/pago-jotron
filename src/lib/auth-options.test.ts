import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getUserByEmail = vi.fn();
vi.mock('@/lib/db/queries', () => ({ getUserByEmail: (e: string) => getUserByEmail(e) }));

import { authOptions } from './auth-options';

/** Firma de `authorize` de NextAuth. */
type Authorize = (credentials: Record<string, string>) => Promise<unknown>;
// El proveedor guarda `authorize` en `options` al construirse.
const authorize = (authOptions.providers[0] as unknown as { options: { authorize: Authorize } })
    .options.authorize;

const user = {
    id: 7,
    name: 'Ana',
    role: 'customer',
    isActive: true,
    passwordHash: bcrypt.hashSync('Correcta123', 4),
};

beforeEach(() => getUserByEmail.mockReset());

describe('authorize', () => {
    it('devuelve el usuario con la contraseña correcta', async () => {
        getUserByEmail.mockResolvedValue(user);
        expect(await authorize({ email: 'a@b.es', password: 'Correcta123' })).toMatchObject({
            id: '7',
        });
    });

    it('cuenta desactivada y contraseña correcta: AccountDisabled', async () => {
        getUserByEmail.mockResolvedValue({ ...user, isActive: false });
        await expect(authorize({ email: 'a@b.es', password: 'Correcta123' })).rejects.toThrow(
            'AccountDisabled',
        );
    });

    it('cuenta desactivada y contraseña errónea: null, igual que una cuenta activa', async () => {
        getUserByEmail.mockResolvedValue({ ...user, isActive: false });
        expect(await authorize({ email: 'a@b.es', password: 'Mala12345' })).toBeNull();
    });

    it('correo que no existe: null', async () => {
        getUserByEmail.mockResolvedValue(undefined);
        expect(await authorize({ email: 'x@b.es', password: 'Correcta123' })).toBeNull();
    });
});
