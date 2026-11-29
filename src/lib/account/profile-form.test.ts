import { describe, expect, it } from 'vitest';
import {
    formatBirthDate,
    profileApiErrors,
    profileFormDefaults,
    validateProfileForm,
} from './profile-form';

const values = { name: 'Ana', lastName: 'López', phone: '600 123 456', idCard: '' };

describe('validateProfileForm', () => {
    it('normaliza teléfono y NIF', () => {
        expect(validateProfileForm({ ...values, idCard: 'x1234567z' })).toEqual({
            ok: true,
            data: { name: 'Ana', lastName: 'López', phone: '600123456', idCard: 'X1234567Z' },
        });
    });

    it('el teléfono es obligatorio', () => {
        const result = validateProfileForm({ ...values, phone: '' });
        expect(result).toMatchObject({ ok: false, errors: { phone: expect.any(String) } });
    });
});

describe('profileApiErrors', () => {
    it('devuelve el primer mensaje de cada campo conocido', () => {
        expect(profileApiErrors({ birthDate: ['Mal'], phone: ['Tel'], otro: ['x'] })).toEqual({
            phone: 'Tel',
        });
    });

    it('ignora lo que no es un objeto', () => {
        expect(profileApiErrors(null)).toEqual({});
        expect(profileApiErrors('x')).toEqual({});
    });
});

describe('profileFormDefaults', () => {
    it('rellena con los nulos vacíos', () => {
        expect(
            profileFormDefaults({ name: 'Ana', lastName: null, phone: '600123456', idCard: null }),
        ).toEqual({ name: 'Ana', lastName: '', phone: '600123456', idCard: '' });
    });
});

describe('formatBirthDate', () => {
    it('la escribe en texto', () => {
        expect(formatBirthDate('1990-09-03')).toBe('3 de septiembre de 1990');
    });

    it('deja igual lo que no tiene el formato', () => {
        expect(formatBirthDate('x')).toBe('x');
    });
});
