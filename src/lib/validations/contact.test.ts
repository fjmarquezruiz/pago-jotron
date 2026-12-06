import { describe, expect, it } from 'vitest';
import { CONTACT_MESSAGE_MAX, contactSchema } from './contact';

const valid = {
    name: 'Juan García',
    email: 'juan@ejemplo.com',
    phone: '',
    subject: 'Visita',
    message: 'Hola',
};

describe('contactSchema', () => {
    it('admite el teléfono vacío o español', () => {
        expect(contactSchema.safeParse(valid).success).toBe(true);
        expect(contactSchema.safeParse({ ...valid, phone: '+34 600 123 456' }).success).toBe(true);
    });

    it.each([
        ['name', '  '],
        ['email', 'juan'],
        ['phone', '123'],
        ['subject', ''],
        ['subject', 'Hola\nBcc: otro@ejemplo.com'],
        ['message', ''],
        ['message', 'a'.repeat(CONTACT_MESSAGE_MAX + 1)],
    ])('rechaza %s no válido', (field, value) => {
        const result = contactSchema.safeParse({ ...valid, [field]: value });
        expect(result.error?.issues[0].path).toEqual([field]);
    });
});
