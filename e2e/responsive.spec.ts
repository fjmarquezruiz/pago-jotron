import { expect, test, type Page } from '@playwright/test';
import { SESSIONS, WIDTHS, visitPages } from './responsive-paginas';
import { closeDb } from './support';

/**
 * Responsive (A12, RNF2): a cada ancho de los breakpoints, ninguna página tiene scroll horizontal
 * (`scrollWidth <= innerWidth`). Si alguna lo tiene, el fallo dice cuál, a qué ancho y qué elemento
 * es el que más se sale. Solo se lee; el pedido que necesita el cliente lo crea y lo borra cada prueba.
 */

/** Lo que se sale de la ventana, y el elemento que más. */
interface Overflow {
    scrollWidth: number;
    innerWidth: number;
    culprit: string;
}

/**
 * Mide el desbordamiento horizontal de la página abierta.
 *
 * @returns `null` si no hay scroll horizontal; si lo hay, el ancho del documento y el elemento cuyo
 * borde derecho llega más lejos. No cuenta lo que queda recortado por un contenedor con `overflow`
 * ni lo que es `fixed` (no ensanchan el documento).
 */
async function measure(page: Page): Promise<Overflow | null> {
    return page.evaluate(() => {
        const root = document.documentElement;
        if (root.scrollWidth <= window.innerWidth) return null;

        /** Dice si un contenedor recorta el elemento, así que no desborda la página. */
        const clipped = (element: Element, right: number): boolean => {
            for (let parent = element.parentElement; parent; parent = parent.parentElement) {
                const style = getComputedStyle(parent);
                if (style.position === 'fixed') return true;
                if (parent === document.body || parent === root) return false;
                if (style.overflowX !== 'visible' && parent.getBoundingClientRect().right < right)
                    return true;
            }
            return false;
        };

        let widest: { element: Element; right: number } | undefined;
        for (const element of Array.from(document.body.querySelectorAll('*'))) {
            const rect = element.getBoundingClientRect();
            if (rect.width === 0 || rect.right <= window.innerWidth) continue;
            const style = getComputedStyle(element);
            if (style.position === 'fixed' || style.visibility === 'hidden') continue;
            if (clipped(element, rect.right)) continue;
            if (!widest || rect.right > widest.right) widest = { element, right: rect.right };
        }

        const element = widest?.element;
        const classes = (element?.getAttribute('class') ?? '').split(/\s+/).slice(0, 4).join('.');
        const text = (element?.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
        return {
            scrollWidth: root.scrollWidth,
            innerWidth: window.innerWidth,
            culprit: element
                ? `<${element.tagName.toLowerCase()}${classes ? `.${classes}` : ''}> hasta ${Math.round(widest?.right ?? 0)} px, «${text}»`
                : 'ningún elemento (lo ensancha algo que no se ve)',
        };
    });
}

test.afterAll(async () => {
    await closeDb();
});

for (const session of SESSIONS) {
    for (const width of WIDTHS) {
        test(`sin scroll horizontal a ${width} px (${session})`, async ({ browser }) => {
            // Cada página de las que no se han abierto antes compila en frío con `pnpm dev`.
            test.setTimeout(480_000);
            const failures: string[] = [];

            await visitPages(browser, session, width, async (page, { name, path }) => {
                const overflow = await measure(page);
                if (overflow)
                    failures.push(
                        `${name} (${path}) a ${width} px: el documento mide ${overflow.scrollWidth} px y la ventana ${overflow.innerWidth}. Elemento más ancho: ${overflow.culprit}`,
                    );
            });

            expect(failures, `Páginas con scroll horizontal:\n${failures.join('\n')}`).toEqual([]);
        });
    }
}
