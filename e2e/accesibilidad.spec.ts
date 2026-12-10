import { mkdir, writeFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SESSIONS, visitPages } from './responsive-paginas';
import { ADMIN_USER, PRODUCT, closeDb, newDevice, signInWithApi, sql } from './support';

/**
 * Accesibilidad (A12, RNF2, WCAG 2.1 AA): en las mismas páginas y sesiones que el responsive, a 360 y
 * a 1440 px, pasa axe con las etiquetas `wcag2a`, `wcag2aa`, `wcag21a` y `wcag21aa`. Falla con
 * cualquier violación `serious` o `critical` y dice página, ancho, regla y selector; las `moderate`
 * y `minor` van a `capturas/a12/axe-menores.md` sin hacer fallar. No excluye ninguna regla ni
 * ningún elemento. Además comprueba en cada página un solo `h1`, `html[lang="es"]` y que el foco
 * del teclado se vea. Solo se lee; el pedido que necesita el cliente lo crea y lo borra cada prueba.
 */

const WIDTHS = [360, 1440] as const;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
/** Cuántas veces se pulsa Tab en cada página para mirar el contorno del foco. */
const TABS = 3;

/** Una violación menor, para el informe. */
interface Minor {
    page: string;
    width: number;
    rule: string;
    impact: string;
    help: string;
    targets: string[];
}

const minors: Minor[] = [];

test.afterAll(async () => {
    await closeDb();
    const lines = [
        `Violaciones de axe de impacto moderate y minor (${minors.length})`,
        '',
        'Reglas: wcag2a, wcag2aa, wcag21a y wcag21aa, a 360 y 1440 px. No hacen fallar el test.',
        '',
        '| Ancho | Página | Impacto | Regla | Elementos |',
        '| --- | --- | --- | --- | --- |',
        ...minors.map(
            ({ width, page, impact, rule, help, targets }) =>
                `| ${width} | ${page} | ${impact} | ${rule}: ${help} | ${targets
                    .slice(0, 3)
                    .map((target) => `\`${target.replace(/\|/g, '\\|')}\``)
                    .join(
                        '<br>',
                    )}${targets.length > 3 ? `<br>…y ${targets.length - 3} más` : ''} |`,
        ),
    ];
    await mkdir('capturas/a12', { recursive: true });
    await writeFile('capturas/a12/axe-menores.md', `${lines.join('\n')}\n`);
});

/**
 * Pulsa Tab `TABS` veces y devuelve lo que no se ve de cada foco.
 *
 * Un foco cuenta como visible si el elemento, o un contenedor suyo (las tarjetas con enlace
 * estirado pintan el contorno en la tarjeta), tiene contorno de 2 px o más y no es transparente, o
 * si el elemento tiene un anillo (`box-shadow`).
 */
async function invisibleFocus(page: Page): Promise<string[]> {
    const problems: string[] = [];
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    for (let i = 0; i < TABS; i++) {
        await page.keyboard.press('Tab');
        const problem = await page.evaluate(() => {
            const focused = document.activeElement as HTMLElement | null;
            if (!focused || focused === document.body) return null;
            const outlined = (element: Element) => {
                const style = getComputedStyle(element);
                return (
                    style.outlineStyle !== 'none' &&
                    parseFloat(style.outlineWidth) >= 2 &&
                    style.outlineColor !== 'rgba(0, 0, 0, 0)'
                );
            };
            let visible = getComputedStyle(focused).boxShadow !== 'none';
            for (let el: Element | null = focused, depth = 0; el && depth < 4; depth++) {
                if (outlined(el)) visible = true;
                el = el.parentElement;
            }
            if (visible) return null;
            const classes = (focused.getAttribute('class') ?? '')
                .split(/\s+/)
                .slice(0, 3)
                .join('.');
            const text = (focused.getAttribute('aria-label') ?? focused.textContent ?? '')
                .trim()
                .replace(/\s+/g, ' ')
                .slice(0, 40);
            return `<${focused.tagName.toLowerCase()}${classes ? `.${classes}` : ''}> «${text}»`;
        });
        if (problem) problems.push(problem);
    }
    return problems;
}

for (const session of SESSIONS) {
    for (const width of WIDTHS) {
        test(`accesibilidad a ${width} px (${session})`, async ({ browser }) => {
            // Cada página de las que no se han abierto antes compila en frío con `pnpm dev`.
            test.setTimeout(480_000);
            const failures: string[] = [];

            await visitPages(browser, session, width, async (page, { name, path }) => {
                const where = `${name} (${path}) a ${width} px`;

                const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
                for (const { id, impact, help, nodes } of results.violations) {
                    const targets = nodes.map(({ target }) => target.join(' >> '));
                    if (impact === 'serious' || impact === 'critical') {
                        failures.push(
                            `${where}: [${impact}] ${id} — ${help}. Elementos: ${targets.slice(0, 5).join(' | ')}${targets.length > 5 ? ` …y ${targets.length - 5} más` : ''}`,
                        );
                    } else {
                        minors.push({
                            page: name,
                            width,
                            rule: id,
                            impact: impact ?? 'minor',
                            help,
                            targets,
                        });
                    }
                }

                const h1s = await page.getByRole('heading', { level: 1 }).count();
                if (h1s !== 1) failures.push(`${where}: hay ${h1s} h1 y debe haber uno`);

                const lang = await page.locator('html').getAttribute('lang');
                if (lang !== 'es') failures.push(`${where}: html lang="${lang}" y debe ser "es"`);

                for (const problem of await invisibleFocus(page))
                    failures.push(`${where}: el foco no se ve en ${problem}`);
            });

            expect(failures, `Problemas de accesibilidad:\n${failures.join('\n')}`).toEqual([]);
        });
    }
}

test.describe('Estructura de la página', () => {
    for (const width of WIDTHS) {
        test(`la portada tiene un landmark banner a ${width} px`, async ({ browser }) => {
            const device = await newDevice(browser);
            try {
                const page = await device.newPage();
                await page.setViewportSize({ width, height: 900 });
                await page.goto('/');
                await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
                // `banner`: la cabecera del sitio, que no puede ir dentro de `<main>`.
                await expect(page.getByRole('banner')).toHaveCount(1);
                await expect(
                    page.getByRole('main').getByRole('navigation', { name: 'Principal' }),
                ).toHaveCount(0);
            } finally {
                await device.close();
            }
        });

        test(`la tabla apilada conserva su semántica a ${width} px`, async ({ browser }) => {
            const [{ id }] = await sql<{ id: number }>(
                'SELECT product_id AS id FROM products WHERE slug = ?',
                [PRODUCT.slug],
            );
            const device = await newDevice(browser);
            try {
                await signInWithApi(device, ADMIN_USER);
                const page = await device.newPage();
                await page.setViewportSize({ width, height: 900 });
                await page.goto(`/admin/productos/${id}`);
                // «Presentaciones y stock» es una `<Table stacked>`: a 360 px es `display: block`.
                const table = page.locator('table');
                // Roles explícitos (Safari y VoiceOver pierden la semántica de una tabla con
                // `display: block`); Chromium la conserva, por eso se mira también el atributo.
                await expect(table).toHaveAttribute('role', 'table');
                await expect(table.locator('thead')).toHaveAttribute('role', 'rowgroup');
                await expect(table.locator('tbody')).toHaveAttribute('role', 'rowgroup');
                await expect(table.locator('th').first()).toHaveAttribute('role', 'columnheader');
                await expect(table.locator('tbody tr').first()).toHaveAttribute('role', 'row');
                await expect(table.locator('tbody td').first()).toHaveAttribute('role', 'cell');
                await expect(table).toHaveCount(1);
                const headers = table.getByRole('columnheader');
                await expect(headers).toHaveCount(6);
                // Cabecera y al menos una fila de datos, con una celda por columna.
                const rows = table.getByRole('row');
                expect(await rows.count()).toBeGreaterThanOrEqual(2);
                const dataRow = rows.filter({
                    has: page.getByLabel('Formato de la presentación 1'),
                });
                // Una celda por columna. Apilada (< 768 px), la de «Acciones» sin botón se oculta del todo.
                await expect(dataRow.getByRole('cell')).toHaveCount(width < 768 ? 5 : 6);
                await expect(
                    dataRow
                        .getByRole('cell')
                        .filter({ has: page.getByLabel('Formato de la presentación 1') }),
                ).toHaveCount(1);
            } finally {
                await device.close();
            }
        });
    }
});
