import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPrivatePage, isPublicPath } from './access';

const APP_DIR = path.resolve(__dirname, '../../app');

/** Las rutas de todas las páginas de `src/app`: sin grupos `(x)` y con un valor en los `[x]`. */
const routes = readdirSync(APP_DIR, { recursive: true, encoding: 'utf8' })
    .filter((file) => path.basename(file) === 'page.tsx')
    .map((file) => {
        const segments = path
            .dirname(file)
            .split(path.sep)
            .filter((segment) => segment !== '.' && !/^\(.*\)$/.test(segment))
            .map((segment) => segment.replace(/^\[.*\]$/, '1'));
        return `/${segments.join('/')}`;
    });

describe('clasificación de las páginas', () => {
    it.each(routes)('%s es pública o privada, y no las dos', (route) => {
        expect(isPublicPath(route)).not.toBe(isPrivatePage(route));
    });
});
