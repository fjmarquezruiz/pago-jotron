import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cloudinaryBlurUrl, cloudinaryLoader } from './cloudinary';

describe('cloudinaryLoader', () => {
    beforeEach(() => {
        vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'demo');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('monta la URL con la calidad que pide Next', () => {
        expect(
            cloudinaryLoader({
                src: 'pago-jotron/productos/payoya-negra-2022',
                width: 640,
                quality: 75,
            }),
        ).toBe(
            'https://res.cloudinary.com/demo/image/upload/f_auto,c_limit,w_640,q_75/pago-jotron/productos/payoya-negra-2022',
        );
    });

    it('usa q_auto cuando no hay calidad', () => {
        expect(
            cloudinaryLoader({ src: 'pago-jotron/productos/payoya-negra-2022', width: 384 }),
        ).toBe(
            'https://res.cloudinary.com/demo/image/upload/f_auto,c_limit,w_384,q_auto/pago-jotron/productos/payoya-negra-2022',
        );
    });
});

describe('cloudinaryBlurUrl', () => {
    it('pide una versión de 20 px desenfocada del public_id', () => {
        vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'demo');
        expect(cloudinaryBlurUrl('pago-jotron/home/hero')).toBe(
            'https://res.cloudinary.com/demo/image/upload/f_auto,c_limit,w_20,q_30,e_blur:200/pago-jotron/home/hero',
        );
        vi.unstubAllEnvs();
    });
});
