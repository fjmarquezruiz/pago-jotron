import { describe, expect, it } from 'vitest';
import { clientIp, CONTACT_LIMIT, hashIp, isOverLimit } from './rate-limit';

describe('límite de envíos de contacto', () => {
    it('deja pasar hasta el cupo y no uno más', () => {
        expect(isOverLimit(CONTACT_LIMIT)).toBe(false);
        expect(isOverLimit(CONTACT_LIMIT + 1)).toBe(true);
    });

    it('toma la primera IP de x-forwarded-for', () => {
        expect(clientIp(new Headers({ 'x-forwarded-for': '1.2.3.4, 10.0.0.1' }))).toBe('1.2.3.4');
        expect(clientIp(new Headers())).toBe('desconocida');
    });

    it('no guarda la IP en claro', () => {
        expect(hashIp('1.2.3.4', 'clave')).toMatch(/^[0-9a-f]{64}$/);
        expect(hashIp('1.2.3.4', 'clave')).not.toBe(hashIp('1.2.3.5', 'clave'));
    });
});
