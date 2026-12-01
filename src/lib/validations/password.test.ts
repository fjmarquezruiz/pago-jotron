import { describe, expect, it } from 'vitest';
import { registerSchema } from './auth';
import { PASSWORD_REQUIREMENTS, passwordChangeSchema } from './password';

const valid = { currentPassword: 'Vieja123', newPassword: 'Nueva123!' };

describe('passwordChangeSchema', () => {
    it('acepta una contraseña nueva que cumple los cuatro requisitos', () => {
        expect(passwordChangeSchema.parse(valid)).toEqual(valid);
    });

    it.each([
        ['Ab1!', 'al menos 8 caracteres'],
        ['nueva123!', 'mayúscula'],
        ['NUEVA123!', 'minúscula'],
        ['NuevaPass!', 'número'],
    ])('rechaza %s: falta %s', (newPassword, part) => {
        const result = passwordChangeSchema.safeParse({ ...valid, newPassword });
        expect(result.success).toBe(false);
        expect(result.error?.flatten().fieldErrors.newPassword?.join(' ')).toContain(part);
    });

    it('pide la contraseña actual', () => {
        const result = passwordChangeSchema.safeParse({ ...valid, currentPassword: '' });
        expect(result.error?.flatten().fieldErrors.currentPassword).toEqual([
            'Introduce tu contraseña actual',
        ]);
    });

    it('ignora lo que sobra', () => {
        expect(passwordChangeSchema.parse({ ...valid, userId: 3 })).toEqual(valid);
    });
});

describe('PASSWORD_REQUIREMENTS', () => {
    it('no pide carácter especial', () => {
        expect(PASSWORD_REQUIREMENTS.some((r) => r.id.includes('special'))).toBe(false);
        expect(passwordChangeSchema.safeParse({ ...valid, newPassword: 'Nueva1234' }).success).toBe(
            true,
        );
    });

    it('registro y cambio comparten requisitos y mensajes', () => {
        const registro = registerSchema.shape.password;
        for (const password of ['Ab1', 'nueva1234', 'NUEVA1234', 'NuevaPass', 'Nueva1234']) {
            const a = registro.safeParse(password);
            const b = passwordChangeSchema.shape.newPassword.safeParse(password);
            expect(a.success).toBe(b.success);
            expect(a.error?.issues.map((i) => i.message)).toEqual(
                b.error?.issues.map((i) => i.message),
            );
        }
    });

    it('lista los cuatro requisitos del diseño en orden', () => {
        expect(PASSWORD_REQUIREMENTS.map((r) => r.label)).toEqual([
            'Al menos 8 caracteres',
            'Una letra mayúscula',
            'Una letra minúscula',
            'Un número',
        ]);
    });
});
