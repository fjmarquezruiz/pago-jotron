'use client';

import * as React from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

/** Si la tabla es `stacked`, sus partes llevan `role` explícito (con `display: block` el navegador pierde la semántica). */
const StackedContext = React.createContext(false);

/** El `role` que lleva cada parte de una tabla apilada; `undefined` si no lo es. */
function useStackedRole(role: string): string | undefined {
    return React.useContext(StackedContext) ? role : undefined;
}

/**
 * Tabla de datos (Figma: Table). Envuelve el `<table>` en un contenedor con scroll horizontal.
 * Las cifras llevan `tabular-nums` en `TableCell` con `numeric`.
 *
 * @example
 * <Table>
 *     <TableHeader><TableRow><TableHead>Pedido</TableHead></TableRow></TableHeader>
 *     <TableBody><TableRow><TableCell>#1024</TableCell></TableRow></TableBody>
 * </Table>
 */
const Table = React.forwardRef<
    HTMLTableElement,
    React.HTMLAttributes<HTMLTableElement> & {
        /** Densidad de las filas (Figma: Data Cell size): `sm` 48 px y 14 px, `xs` 40 px y 12 px. */
        size?: 'xs' | 'sm';
        /** Borde y esquinas redondeadas alrededor de la tabla. Quítalo si va dentro de otro panel o sin marco (el carrito). */
        bordered?: boolean;
        /**
         * Por debajo de md (768 px) apila cada fila como una tarjeta: la cabecera queda solo para
         * lectores de pantalla y cada celda muestra su `label` a la izquierda. Pon `label` en
         * todas las `TableCell`. No está en Figma (solo hay frames de tabla a 1920 px).
         */
        stacked?: boolean;
    }
>(({ className, size = 'sm', bordered = true, stacked = false, ...props }, ref) => (
    <div className={cn('relative w-full overflow-x-auto', bordered && 'rounded-sm border')}>
        <StackedContext.Provider value={stacked}>
            <table
                ref={ref}
                role={stacked ? 'table' : undefined}
                data-size={size}
                data-stacked={stacked || undefined}
                className={cn(
                    'group/table w-full caption-bottom text-sm data-[size=xs]:text-xs data-stacked:max-md:block',
                    className,
                )}
                {...props}
            />
        </StackedContext.Provider>
    </div>
));
Table.displayName = 'Table';

/** Cabecera (`thead`). */
const TableHeader = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <thead
        ref={ref}
        role={useStackedRole('rowgroup')}
        className={cn(
            'bg-muted group-data-stacked/table:max-md:sr-only [&_tr]:border-b',
            className,
        )}
        {...props}
    />
));
TableHeader.displayName = 'TableHeader';

/** Cuerpo (`tbody`). `striped` alterna el fondo de las filas pares. */
const TableBody = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement> & { striped?: boolean }
>(({ className, striped = false, ...props }, ref) => (
    <tbody
        ref={ref}
        role={useStackedRole('rowgroup')}
        className={cn(
            'group-data-stacked/table:max-md:block [&_tr:last-child]:border-0',
            striped && '[&_tr:nth-child(even)]:bg-muted/50',
            className,
        )}
        {...props}
    />
));
TableBody.displayName = 'TableBody';

/** Pie (`tfoot`) para totales. */
const TableFooter = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <tfoot
        ref={ref}
        role={useStackedRole('rowgroup')}
        className={cn('border-t bg-muted font-medium', className)}
        {...props}
    />
));
TableFooter.displayName = 'TableFooter';

/**
 * Fila. Con `aria-selected` se marca con fondo y un borde izquierdo de marca
 * (el estado no depende solo del color).
 */
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
    ({ className, ...props }, ref) => (
        <tr
            ref={ref}
            role={useStackedRole('row')}
            className={cn(
                'border-b bg-background transition-colors hover:bg-muted/50 aria-selected:bg-brand-subtle aria-selected:shadow-[inset_3px_0_0_var(--brand)] group-data-stacked/table:max-md:flex group-data-stacked/table:max-md:flex-col group-data-stacked/table:max-md:gap-gap-xs group-data-stacked/table:max-md:p-inset-md',
                className,
            )}
            {...props}
        />
    ),
);
TableRow.displayName = 'TableRow';

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
    /**
     * Orden de la columna (Figma: sort). Con `none` la columna es ordenable pero no está
     * ordenada. Sin `sort`, la cabecera es texto normal.
     */
    sort?: 'none' | 'ascending' | 'descending';
    /** Se llama al pulsar una cabecera ordenable. */
    onSort?: () => void;
    /** Alineación del texto (Figma: align). */
    align?: 'left' | 'center' | 'right';
}

const alignClass = { left: 'text-left', center: 'text-center', right: 'text-right' };

/**
 * Celda de cabecera (`th`). Con `sort` y `onSort` se convierte en un botón que ordena
 * y pone `aria-sort` en la celda.
 */
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
    ({ className, sort, onSort, align = 'left', children, ...props }, ref) => {
        const stackedRole = useStackedRole('columnheader');
        const SortIcon =
            sort === 'ascending' ? ArrowUp : sort === 'descending' ? ArrowDown : ChevronsUpDown;
        return (
            <th
                ref={ref}
                role={stackedRole}
                scope="col"
                aria-sort={sort && sort !== 'none' ? sort : undefined}
                className={cn(
                    'h-control-md px-inset-md align-middle text-xs font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:w-10',
                    alignClass[align],
                    className,
                )}
                {...props}
            >
                {sort ? (
                    <button
                        type="button"
                        onClick={onSort}
                        className="-mx-1 inline-flex cursor-pointer items-center gap-gap-2xs rounded-xs px-1 hover:bg-accent"
                    >
                        {children}
                        <SortIcon
                            aria-hidden="true"
                            className={cn(
                                'size-4',
                                sort === 'none' ? 'text-muted-foreground' : 'text-foreground',
                            )}
                        />
                    </button>
                ) : (
                    children
                )}
            </th>
        );
    },
);
TableHead.displayName = 'TableHead';

/**
 * Celda de datos (`td`). `numeric` alinea a la derecha con cifras tabulares,
 * `align` cambia la alineación y `emphasis` pone el texto en medium (Figma: emphasis).
 */
const TableCell = React.forwardRef<
    HTMLTableCellElement,
    React.TdHTMLAttributes<HTMLTableCellElement> & {
        numeric?: boolean;
        align?: 'left' | 'center' | 'right';
        emphasis?: boolean;
        /** Nombre de la columna: en una tabla `stacked` se muestra junto al valor en móvil. */
        label?: string;
    }
>(({ className, numeric = false, align, emphasis, label, ...props }, ref) => (
    <td
        ref={ref}
        role={useStackedRole('cell')}
        data-label={label}
        className={cn(
            'h-12 px-inset-md py-inset-sm align-middle group-data-[size=xs]/table:h-10 group-data-[size=xs]/table:py-inset-xs',
            'group-data-stacked/table:max-md:flex group-data-stacked/table:max-md:h-auto group-data-stacked/table:max-md:min-w-0 group-data-stacked/table:max-md:items-center group-data-stacked/table:max-md:justify-between group-data-stacked/table:max-md:gap-gap-md group-data-stacked/table:max-md:p-0 group-data-stacked/table:max-md:text-right group-data-stacked/table:max-md:before:shrink-0 group-data-stacked/table:max-md:before:text-left group-data-stacked/table:max-md:before:font-medium group-data-stacked/table:max-md:before:text-muted-foreground group-data-stacked/table:max-md:before:content-[attr(data-label)] group-data-stacked/table:max-md:empty:hidden',
            numeric && 'text-right tabular-nums',
            align && alignClass[align],
            emphasis && 'font-medium',
            className,
        )}
        {...props}
    />
));
TableCell.displayName = 'TableCell';

/**
 * Fila de estado vacío (Figma: Table state=empty). Ocupa todas las columnas.
 *
 * @example
 * <TableBody><TableEmpty colSpan={4}><EmptyState bordered={false} className="min-h-0" title="Sin pedidos" /></TableEmpty></TableBody>
 */
function TableEmpty({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
    return (
        <tr role={useStackedRole('row')}>
            <td
                role={useStackedRole('cell')}
                colSpan={colSpan}
                className="px-inset-md py-inset-2xl text-center"
            >
                {children}
            </td>
        </tr>
    );
}

/**
 * Filas de carga (Figma: Table state=loading): esqueletos con la misma altura que los datos.
 *
 * @example
 * <TableBody><TableSkeleton rows={5} columns={4} /></TableBody>
 */
function TableSkeleton({ rows = 5, columns }: { rows?: number; columns: number }) {
    const rowRole = useStackedRole('row');
    const cellRole = useStackedRole('cell');
    return (
        <>
            {Array.from({ length: rows }, (_, r) => (
                <tr key={r} role={rowRole} aria-hidden="true" className="border-b last:border-0">
                    {Array.from({ length: columns }, (_, c) => (
                        <td
                            key={c}
                            role={cellRole}
                            className="h-12 px-inset-md group-data-[size=xs]/table:h-10"
                        >
                            <Skeleton variant="text" className="h-3 w-3/4" />
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
}

/** Título accesible de la tabla. */
const TableCaption = React.forwardRef<
    HTMLTableCaptionElement,
    React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
    <caption
        ref={ref}
        className={cn('mt-gap-md text-sm text-muted-foreground', className)}
        {...props}
    />
));
TableCaption.displayName = 'TableCaption';

export {
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHead,
    TableRow,
    TableCell,
    TableCaption,
    TableEmpty,
    TableSkeleton,
};
