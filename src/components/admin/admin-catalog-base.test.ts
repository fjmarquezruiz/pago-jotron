import { createElement, type ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

import { AdminBox } from './admin-box';
import { AdminFormPage } from './admin-form-page';
import { AdminListFilters } from './admin-list-filters';
import { rowMenuEntries } from './admin-row-menu';
import { AdminSalesToggle, salesStatusSteps } from './admin-sales-toggle';
import { AdminValuesTable } from './admin-values-table';

describe('AdminBox', () => {
    it('título, acción de cabecera y contenido', () => {
        const html = renderToStaticMarkup(
            createElement(
                AdminBox,
                {
                    title: 'Presentaciones',
                    titleId: 'p',
                    action: createElement('button', null, 'Añadir'),
                } as unknown as ComponentProps<typeof AdminBox>,
                'contenido',
            ),
        );
        expect(html).toContain('aria-labelledby="p"');
        expect(html).toContain('Presentaciones');
        expect(html).toContain('Añadir');
        expect(html).toContain('contenido');
    });
});

describe('AdminFormPage', () => {
    /** Renderiza el componente a HTML. */
    const render = (props = {}) =>
        renderToStaticMarkup(
            createElement(
                AdminFormPage,
                {
                    breadcrumb: [{ label: 'Bodegas', href: '/admin/bodegas' }, { label: 'Nueva' }],
                    title: 'Nueva bodega',
                    formId: 'f',
                    onSubmit: () => undefined,
                    cancelHref: '/admin/bodegas',
                    ...props,
                } as unknown as ComponentProps<typeof AdminFormPage>,
                'cajas',
            ),
        );
    it('Cancelar y Guardar en las dos barras, enlazados al formulario', () => {
        const html = render();
        expect(html.match(/Cancelar/g)).toHaveLength(2);
        expect(html.match(/form="f"/g)).toHaveLength(2);
        expect(html).toContain('href="/admin/bodegas"');
        expect(html).toContain('cajas');
    });
    it('el estado solo va arriba y Guardar se desactiva sin cambios', () => {
        const html = render({ status: createElement('i', null, 'ESTADO'), saveDisabled: true });
        expect(html.match(/ESTADO/g)).toHaveLength(1);
        expect(html.match(/disabled=""/g)).toHaveLength(2);
    });
});

describe('AdminSalesToggle', () => {
    /** Renderiza el componente a HTML. */
    const render = (isBlocked: boolean) =>
        renderToStaticMarkup(
            createElement(AdminSalesToggle, {
                isBlocked,
                noun: 'producto',
                article: 'El',
                name: 'Reserva',
                onChange: async () => true,
            }),
        );
    it('encendido es «A la venta»; apagado, «Ventas bloqueadas»', () => {
        expect(render(false)).toContain('A la venta');
        expect(render(false)).toContain('aria-checked="true"');
        expect(render(true)).toContain('Ventas bloqueadas');
        expect(render(true)).toContain('aria-checked="false"');
    });
});

describe('salesStatusSteps', () => {
    const steps = salesStatusSteps({ noun: 'producto', article: 'El', name: 'Reserva' });
    it('hay modal para bloquear y para poner a la venta', () => {
        expect(steps.off.title).toBe('Bloquear producto');
        expect(steps.on.title).toBe('Poner a la venta producto');
        expect(steps.on.confirmLabel).toBe('Poner a la venta');
    });
    it('el modal de bloqueo admite título, botón y aviso propios', () => {
        const custom = salesStatusSteps({
            noun: 'bodega',
            article: 'La',
            name: 'Lustau',
            blockTitle: '¿Bloquear ventas de la bodega?',
            blockConfirmLabel: 'Bloquear ventas',
            blockExtra: 'AVISO',
        });
        expect(custom.off.title).toBe('¿Bloquear ventas de la bodega?');
        expect(custom.off.confirmLabel).toBe('Bloquear ventas');
        expect(custom.off.extra).toBe('AVISO');
        expect(custom.on.extra).toBeUndefined();
    });
});

describe('rowMenuEntries', () => {
    it('Editar primero, luego el separador y después el resto', () => {
        const edit = { label: 'Editar' };
        const block = { label: 'Bloquear ventas' };
        expect(rowMenuEntries(edit, [block])).toEqual([edit, 'separator', block]);
        expect(rowMenuEntries(edit, [])).toEqual([edit]);
    });
});

describe('AdminValuesTable: patrón de acciones', () => {
    /** Fila mínima de prueba. */
    type Row = { id: number; name: string };
    /** Renderiza el componente a HTML. */
    const render = (props: Record<string, unknown>) =>
        renderToStaticMarkup(
            createElement(AdminValuesTable<Row>, {
                rows: [{ id: 1, name: 'Lustau' }],
                getRowKey: (r) => r.id,
                getRowName: (r) => r.name,
                columns: [{ key: 'name', header: 'Bodega', isName: true, cell: (r) => r.name }],
                ...props,
            }),
        );
    /** Enlace de edición de prueba. */
    const editHref = () => '/admin/bodegas/1';

    it('con dos acciones: menú ⋯ y el nombre enlazado, sin iconos sueltos', () => {
        const html = render({
            editHref,
            status: () => ({
                active: true,
                onLabel: 'Poner a la venta',
                offLabel: 'Bloquear ventas',
                steps: salesStatusSteps({ noun: 'bodega', article: 'La', name: 'Lustau' }),
                onChange: async () => true,
            }),
        });
        expect(html).toContain('aria-label="Acciones de Lustau"');
        expect(html).toMatch(/<a[^>]*href="\/admin\/bodegas\/1"[^>]*>Lustau<\/a>/);
        expect(html).not.toContain('Editar');
    });

    it('con solo Editar: sin menú ni columna, basta el nombre', () => {
        const html = render({ editHref });
        expect(html).toContain('href="/admin/bodegas/1"');
        expect(html).not.toContain('Acciones');
    });

    it('si se edita en un modal y es la única acción, botón con el icono de Editar', () => {
        const html = render({ onEdit: () => undefined });
        expect(html).toContain('aria-label="Editar Lustau"');
        expect(html).not.toContain('Acciones de');
    });

    it('si el nombre lleva a otra ficha, Editar queda como botón de icono', () => {
        const html = render({ onEdit: () => undefined, nameHref: () => '/admin/uvas/1' });
        expect(html).toContain('href="/admin/uvas/1"');
        expect(html).toContain('aria-label="Editar Lustau"');
        expect(html).not.toContain('Acciones de');
    });
});

describe('AdminListFilters', () => {
    it('chips, limpiar, lupa y botón de crear', () => {
        const html = renderToStaticMarkup(
            createElement(AdminListFilters, {
                chips: [{ label: 'Estado: todos' }],
                clearHref: '/admin/bodegas',
                onSearch: () => undefined,
                searchLabel: 'Buscar bodegas',
                filterPanel: () => null,
                action: (size) => createElement('b', null, `Nueva ${size}`),
            }),
        );
        expect(html).toContain('Estado: todos');
        expect(html).toContain('href="/admin/bodegas"');
        expect(html).toContain('aria-label="Buscar bodegas"');
        expect(html).toContain('Filtrar');
        expect(html).toContain('Nueva xs');
    });
});

describe('AdminValuesTable', () => {
    /** Fila de prueba de la tabla. */
    interface Row {
        id: number;
        name: string;
        inUse: boolean;
    }
    const rows: Row[] = [
        { id: 1, name: 'Tempranillo', inUse: true },
        { id: 2, name: 'Garnacha', inUse: false },
    ];
    const html = renderToStaticMarkup(
        createElement(AdminValuesTable<Row>, {
            rows,
            getRowKey: (r) => r.id,
            getRowName: (r) => r.name,
            editHref: (r) => `/admin/uvas/${r.id}`,
            onDelete: () => undefined,
            canDelete: (r) => !r.inUse,
            columns: [
                { key: 'id', header: 'ID', strong: true, cell: (r) => `GRA-${r.id}` },
                { key: 'name', header: 'Uva', isName: true, cell: (r) => r.name },
            ],
        }),
    );
    it('cabeceras, filas y columna de acciones', () => {
        expect(html).toContain('Uva');
        expect(html).toContain('GRA-2');
        expect(html).toContain('Acciones');
        expect(html).toContain('href="/admin/uvas/1"');
    });
    it('solo los valores sin uso, que además se pueden eliminar, llevan menú', () => {
        expect(html).not.toContain('Acciones de Tempranillo');
        expect(html).toContain('Acciones de Garnacha');
    });
});

describe('AdminSalesToggle: confirmaciones', () => {
    it('no pinta ningún modal hasta tocar el interruptor', () => {
        const html = renderToStaticMarkup(
            createElement(AdminSalesToggle, {
                isBlocked: true,
                noun: 'bodega',
                article: 'La',
                name: 'Lustau',
                onChange: async () => true,
            }),
        );
        expect(html).not.toContain('Poner a la venta');
        expect(html).not.toContain('Bloquear bodega');
    });
});
