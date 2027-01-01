import { describe, expect, it } from 'vitest';
import { imageFileName } from './products';

describe('imageFileName', () => {
    it('quita las carpetas y el sufijo de Cloudinary', () => {
        expect(imageFileName('pago-jotron/productos/tio-pepe-fino_a1b2c3')).toBe('tio-pepe-fino');
    });
    it('deja igual un nombre sin sufijo', () => {
        expect(imageFileName('pago-jotron/productos/enzzd7b5ovlg1o8sp5ek')).toBe(
            'enzzd7b5ovlg1o8sp5ek',
        );
    });
});
