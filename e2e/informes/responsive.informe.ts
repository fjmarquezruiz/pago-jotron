import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test, type Page } from '@playwright/test';
import { SESSIONS, WIDTHS, visitPages } from '../responsive-paginas';
import { closeDb } from '../support';

/**
 * Informe del responsive de A12 (`pnpm responsive:informe`). No es una prueba: nunca falla por lo que
 * encuentra, deja datos para revisar a mano y no corre con la suite ni en la CI.
 *
 * - `capturas/a12/<ancho>/<pagina>.png`: página completa de cada página a cada ancho, para
 *   compararlas con los frames de Figma (1920, 1024, 768, 640 y 480).
 * - `capturas/a12/controles-tactiles.md`: los controles de menos de 44 × 44 px a 360 y 480 px
 *   (`DESIGN.md` §6), también en la consola.
 */

/** Lado mínimo de un área táctil, en px. */
const MIN_SIDE = 44;

/** Anchos en los que se miden las áreas táctiles (móvil). */
const TOUCH_WIDTHS: readonly number[] = [360, 480];

/** Carpeta donde se guardan las capturas del informe responsive. */
const OUT = path.join(process.cwd(), 'capturas', 'a12');

/** Un control pequeño. */
interface SmallControl {
    element: string;
    width: number;
    height: number;
}

/**
 * Los controles visibles de la página con un lado menor de 44 px: botones, enlaces que no son texto
 * dentro de un párrafo, campos, checkboxes, radios, switches y desplegables. Si el control va dentro
 * de una etiqueta (o tiene una con `for`), el área de clic es la de la etiqueta y esa es la que se mide.
 */
async function smallControls(page: Page): Promise<SmallControl[]> {
    return page.evaluate((min) => {
        const selector = [
            'button',
            'a[href]',
            'input:not([type="hidden"])',
            'select',
            'textarea',
            '[role="button"]',
            '[role="link"]',
            '[role="checkbox"]',
            '[role="switch"]',
            '[role="radio"]',
            '[role="combobox"]',
            '[role="menuitem"]',
            '[role="tab"]',
        ].join(',');

        const found = new Map<string, SmallControl>();
        for (const element of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
            const style = getComputedStyle(element);
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            if (element.closest('[aria-hidden="true"], [inert]')) continue;
            // Un enlace en medio del texto de un párrafo queda fuera (WCAG 2.5.8).
            if (element.tagName === 'A' && element.closest('p') && style.display === 'inline')
                continue;
            // Igual si va dentro de una frase suelta (en un div, una etiqueta...): hay más texto
            // junto al enlace en su mismo bloque.
            if (
                element.tagName === 'A' &&
                ['inline', 'inline-flex'].includes(style.display) &&
                Array.from(element.parentElement?.childNodes ?? []).some(
                    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
                )
            )
                continue;

            // Solo en checkboxes, radios y switches la etiqueta es parte de lo que se pulsa; en un
            // campo o un desplegable la etiqueta va encima y el área es la del propio control.
            const toggle =
                ['checkbox', 'radio', 'switch'].includes(element.getAttribute('role') ?? '') ||
                ['checkbox', 'radio'].includes((element as HTMLInputElement).type);
            const id = element.id;
            const label = toggle
                ? (element.closest('label') ??
                  (id ? document.querySelector(`label[for="${id}"]`) : null))
                : null;
            // Un `::after` absoluto (enlace estirado a toda la tarjeta, o área de pulsación ampliada
            // en un interruptor) también se pulsa: cuenta su tamaño si es mayor que el del elemento.
            const after = getComputedStyle(element, '::after');
            const box = (label ?? element).getBoundingClientRect();
            const extra = after.content !== 'none' && after.position === 'absolute';
            const rect = {
                width: Math.max(box.width, extra ? parseFloat(after.width) || 0 : 0),
                height: Math.max(box.height, extra ? parseFloat(after.height) || 0 : 0),
            };
            if (rect.width === 0 || rect.height === 0) continue;
            // Los textos solo para lectores de pantalla miden 1 px y no se tocan.
            if (rect.width <= 1 || rect.height <= 1) continue;
            if (rect.width >= min && rect.height >= min) continue;

            const name =
                element.getAttribute('aria-label') ??
                (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
            const role = element.getAttribute('role') ?? element.tagName.toLowerCase();
            const key = `${role}|${name}|${Math.round(rect.width)}x${Math.round(rect.height)}`;
            found.set(key, {
                element: `${role}${name ? ` «${name}»` : ''}${label ? ' (etiqueta)' : ''}`,
                width: Math.round(rect.width),
                height: Math.round(rect.height),
            });
        }
        return Array.from(found.values());
    }, MIN_SIDE);
}

/** Una fila de la tabla del informe. */
interface Row extends SmallControl {
    page: string;
    viewport: number;
}

/** Resultados que se van acumulando para el informe. */
const rows: Row[] = [];

test.afterAll(async () => {
    await closeDb();
    const lines = [
        `Controles interactivos de menos de ${MIN_SIDE} × ${MIN_SIDE} px (${rows.length})`,
        '',
        '| Ancho | Página | Elemento | Tamaño |',
        '| --- | --- | --- | --- |',
        ...rows.map(
            ({ viewport, page, element, width, height }) =>
                `| ${viewport} | ${page} | ${element} | ${width} × ${height} |`,
        ),
    ];
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path.join(OUT, 'controles-tactiles.md'), `${lines.join('\n')}\n`);
    console.log(`\n${lines.join('\n')}\n`);
});

for (const session of SESSIONS) {
    for (const width of WIDTHS) {
        test(`informe a ${width} px (${session})`, async ({ browser }) => {
            test.setTimeout(600_000);
            mkdirSync(path.join(OUT, String(width)), { recursive: true });

            await visitPages(browser, session, width, async (page, { name }) => {
                await page.screenshot({
                    path: path.join(OUT, String(width), `${name}.png`),
                    fullPage: true,
                });
                if (!TOUCH_WIDTHS.includes(width)) return;
                for (const control of await smallControls(page))
                    rows.push({ page: name, viewport: width, ...control });
            });
        });
    }
}
