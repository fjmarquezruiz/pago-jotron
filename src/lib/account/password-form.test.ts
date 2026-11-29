import { describe, expect, it } from 'vitest';
import { passwordChecks, validatePasswordForm } from './password-form';

const values = {
    currentPassword: 'Vieja123',
    newPassword: 'Nueva123!',
    confirmPassword: 'Nueva123!',
};

describe('passwordChecks', () => {
    it('marca qué requisitos cumple', () => {
        const met = Object.fromEntries(passwordChecks('abc').map((c) => [c.id, c.met]));
        expect(met).toEqual({
            length: false,
            upper: false,
            lower: true,
            number: false,
            special: false,
        });
    });
});

describe('validatePasswordForm', () => {
    it('devuelve los datos de la API sin la repetición', () => {
        expect(validatePasswordForm(values)).toEqual({
            ok: true,
            data: { currentPassword: 'Vieja123', newPassword: 'Nueva123!' },
        });
    });

    it('exige que la repetición coincida', () => {
        expect(validatePasswordForm({ ...values, confirmPassword: 'otra' })).toEqual({
            ok: false,
            errors: { confirmPassword: 'Las contraseñas no coinciden' },
        });
    });

    it('exige repetirla y escribir la actual', () => {
        const result = validatePasswordForm({
            ...values,
            currentPassword: '',
            confirmPassword: '',
        });
        expect(result).toEqual({
            ok: false,
            errors: {
                currentPassword: 'Introduce tu contraseña actual',
                confirmPassword: 'Repite la contraseña nueva',
            },
        });
    });

    it('da el primer requisito que falla', () => {
        const result = validatePasswordForm({
            ...values,
            newPassword: 'Ab1!',
            confirmPassword: 'Ab1!',
        });
        expect(result).toEqual({
            ok: false,
            errors: { newPassword: 'La contraseña debe tener al menos 8 caracteres' },
        });
    });
});
