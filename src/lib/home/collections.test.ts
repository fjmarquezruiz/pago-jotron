import { describe, expect, it } from 'vitest';
import { collectionImage } from './collections';

describe('collectionImage', () => {
    it('da la foto asignada a la tipología', () => {
        expect(collectionImage('Tinto')).toBe('pago-jotron/home/coleccion-botellas');
    });

    it('usa la genérica en una tipología creada desde el panel', () => {
        expect(collectionImage('Vermut')).toBe('pago-jotron/home/coleccion-luces');
    });
});
