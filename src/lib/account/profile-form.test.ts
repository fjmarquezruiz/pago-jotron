import { describe, expect, it } from 'vitest';
import { profileApiErrors, profileFormDefaults, validateProfileForm } from './profile-form';

const values = {
    name: 'Ana',
    lastName: 'López',
    phone: '600 123 456',
    idCard: '',
    birthDay: '3',
    birthMonth: '9',
    birthYear: '1990',
};

describe('validateProfileForm', () => {
    it('compone la fecha y normaliza teléfono y NIF', () => {
        expect(validateProfileForm({ ...values, idCard: 'x1234567z' })).toEqual({
            ok: true,
            data: {
                name: 'Ana',
                lastName: 'López',
                phone: '600123456',
                idCard: 'X1234567Z',
                birthDate: '1990-09-03',
            },
        });
    });

    it('el teléfono es obligatorio', () => {
        const result = validateProfileForm({ ...values, phone: '' });
        expect(result).toMatchObject({ ok: false, errors: { phone: expect.any(String) } });
    });

    it('pide el desplegable que falta', () => {
        expect(validateProfileForm({ ...values, birthMonth: '' })).toEqual({
            ok: false,
            errors: { birthMonth: 'Elige el mes' },
        });
    });

    it('la fecha que no existe sale en el día', () => {
        expect(validateProfileForm({ ...values, birthDay: '31', birthMonth: '2' })).toEqual({
            ok: false,
            errors: { birthDay: 'La fecha no existe' },
        });
    });

    it('rechaza a un menor de edad', () => {
        const year = String(new Date().getFullYear() - 10);
        const result = validateProfileForm({ ...values, birthYear: year });
        expect(result).toEqual({
            ok: false,
            errors: { birthDay: 'Tienes que ser mayor de edad (18 años o más)' },
        });
    });
});

describe('profileApiErrors', () => {
    it('pasa el error de la fecha al primer desplegable', () => {
        expect(profileApiErrors({ birthDate: ['Mal'], phone: ['Tel'], otro: ['x'] })).toEqual({
            birthDay: 'Mal',
            phone: 'Tel',
        });
    });

    it('ignora lo que no es un objeto', () => {
        expect(profileApiErrors(null)).toEqual({});
        expect(profileApiErrors('x')).toEqual({});
    });
});

describe('profileFormDefaults', () => {
    it('rellena con los nulos vacíos y la fecha sin ceros', () => {
        expect(
            profileFormDefaults(
                { name: 'Ana', lastName: null, phone: '600123456', idCard: null },
                '1990-09-03',
            ),
        ).toEqual({
            name: 'Ana',
            lastName: '',
            phone: '600123456',
            idCard: '',
            birthDay: '3',
            birthMonth: '9',
            birthYear: '1990',
        });
    });
});
