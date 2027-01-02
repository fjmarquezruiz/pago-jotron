import { describe, expect, it, vi } from 'vitest';
import {
    ADDRESS_FORM_DEFAULTS,
    addressToFormValues,
    deleteAddressRequest,
    provinceForPostalCode,
    saveAddressRequest,
    toSaveAddressBody,
    validateAddressForm,
} from './address-form';
import { addressSchema } from '@/lib/validations/address';
import type { UserAddress } from '@/lib/db/queries';

const address: UserAddress = {
    id: 3,
    recipientName: 'Juan Moreno',
    phone: '600000000',
    streetType: 'Calle',
    streetName: 'de Alcalá',
    number: '12',
    floor: null,
    postalCode: '28014',
    city: 'Madrid',
    province: 'Madrid',
    country: 'España',
    addressType: 'Envío',
};

const filled = { ...ADDRESS_FORM_DEFAULTS, ...addressToFormValues(address) };

describe('addressToFormValues', () => {
    it('pasa el piso nulo a texto vacío y el teléfono a addressPhone', () => {
        expect(filled).toMatchObject({ floor: '', addressPhone: '600000000', city: 'Madrid' });
    });
});

describe('validateAddressForm', () => {
    it('acepta una dirección completa', () => {
        expect(validateAddressForm(filled).success).toBe(true);
    });

    it('exige número y teléfono aunque Figma los marque opcionales', () => {
        const result = validateAddressForm({ ...filled, number: '', addressPhone: '' });
        expect(result.success).toBe(false);
        if (!result.success) expect(Object.keys(result.errors)).toEqual(['number', 'addressPhone']);
    });
});

describe('toSaveAddressBody', () => {
    it('lo que genera lo acepta la API (addressSchema)', () => {
        const result = validateAddressForm({ ...filled, floor: '3º B' });
        if (!result.success) throw new Error('debería ser válido');
        const body = toSaveAddressBody(result.address, 'Juan Moreno', 3);
        expect(body.replaces).toBe(3);
        expect(body.floor).toBe('3º B');
        expect(addressSchema.safeParse(body).success).toBe(true);
    });

    it('sin piso manda null y sin replaces no lo incluye', () => {
        const result = validateAddressForm(filled);
        if (!result.success) throw new Error('debería ser válido');
        const body = toSaveAddressBody(result.address, 'Juan Moreno');
        expect(body.floor).toBeNull();
        expect('replaces' in body).toBe(false);
    });
});

describe('provinceForPostalCode', () => {
    it('da la provincia con un código válido y vacío si no', () => {
        expect(provinceForPostalCode('29005')).toBe('Málaga');
        expect(provinceForPostalCode('290')).toBe('');
        expect(provinceForPostalCode('99999')).toBe('');
    });
});

/** Simula la respuesta del servidor. */
const reply = (status: number, body: unknown = {}) =>
    vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('saveAddressRequest / deleteAddressRequest', () => {
    it.each([
        [201, 'ok'],
        [401, 'unauthorized'],
        [404, 'missing'],
        [500, 'error'],
    ])('el estado %i es %s', async (status, kind) => {
        expect((await saveAddressRequest({} as never, reply(status))).kind).toBe(kind);
        expect((await deleteAddressRequest(3, reply(status))).kind).toBe(kind);
    });

    it('201 devuelve la dirección creada si la respuesta la trae bien formada', async () => {
        const address = {
            id: 31,
            recipientName: 'Juan Moreno',
            phone: '600123456',
            streetType: 'Calle',
            streetName: 'Larios',
            number: '12',
            floor: null,
            postalCode: '29005',
            city: 'Málaga',
            province: 'Málaga',
            country: 'España',
            addressType: 'Facturación',
        };
        expect(await saveAddressRequest({} as never, reply(201, { address }))).toEqual({
            kind: 'ok',
            address,
        });
        expect(await saveAddressRequest({} as never, reply(201, { address: 5 }))).toEqual({
            kind: 'ok',
        });
    });

    it('400 devuelve los errores por campo, con phone como addressPhone', async () => {
        const outcome = await saveAddressRequest(
            {} as never,
            reply(400, { errors: { phone: ['Teléfono mal'] } }),
        );
        expect(outcome).toEqual({ kind: 'invalid', errors: { addressPhone: 'Teléfono mal' } });
    });

    it('sin red devuelve error y llama a DELETE en la ruta del id', async () => {
        expect((await saveAddressRequest({} as never, vi.fn().mockRejectedValue(1))).kind).toBe(
            'error',
        );
        const spy = reply(200);
        await deleteAddressRequest(7, spy);
        expect(spy).toHaveBeenCalledWith('/api/cuenta/direcciones/7', { method: 'DELETE' });
    });
});
