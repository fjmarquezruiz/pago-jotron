import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CloudinaryImage } from './cloudinary-image';

/** Renderiza la imagen a HTML. */
const html = (props: Partial<React.ComponentProps<typeof CloudinaryImage>> = {}) =>
    renderToStaticMarkup(
        createElement(CloudinaryImage, {
            src: 'pago-jotron/home/hero',
            alt: 'Hero',
            width: 100,
            height: 100,
            ...props,
        }),
    );

describe('CloudinaryImage', () => {
    it('pinta bg-muted mientras carga y conserva su className', () => {
        const out = html({ className: 'object-cover' });
        expect(out).toContain('bg-muted');
        expect(out).toContain('object-cover');
    });

    it('sirve la foto desde Cloudinary, sin blur ni placeholder', () => {
        vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'demo');
        const out = html();
        expect(out).toContain('res.cloudinary.com/demo/image/upload/');
        expect(out).not.toContain('background-image');
        vi.unstubAllEnvs();
    });

    it('respeta el placeholder y el blurDataURL que se pasen a mano', () => {
        const out = html({ placeholder: 'blur', blurDataURL: 'data:image/png;base64,AAAA' });
        expect(out).toContain('background-image');
    });
});
