import { describe, expect, it } from 'vitest';
import { PASSWORD_REQUIREMENTS, passwordChangeSchema } from './password';

const valid = { currentPassword: 'Vieja123', newPassword: 'Nueva123!' };

describe('passwordChangeSchema', () => {
    it('acepta una contraseña nueva que cumple los cinco requisitos', () => {
        expect(passwordChangeSchema.parse(valid)).toEqual(valid);
    });

    it.each([
        ['Ab1!', 'al menos 8 caracteres'],
        ['nueva123!', 'mayúscula'],
        ['NUEVA123!', 'minúscula'],
        ['NuevaPass!', 'número'],
        ['Nueva1234', 'carácter especial'],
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
    it('lista los cinco requisitos del diseño en orden', () => {
        expect(PASSWORD_REQUIREMENTS.map((r) => r.label)).toEqual([
            'Al menos 8 caracteres',
            'Una letra mayúscula',
            'Una letra minúscula',
            'Un número',
            'Un carácter especial (!@#$...)',
        ]);
    });
});
