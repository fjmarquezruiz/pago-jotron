'use client';

import * as React from 'react';
import { ArrowDownWideNarrow, ArrowUpDown, ArrowUpNarrowWide } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

/** Lado al que se queda fija una columna. */
type StickySide = 'left' | 'right';

/**
 * Columna fija: se queda a la vista mientras el resto se desplaza por debajo, así que hereda el
 * fondo opaco de su fila. La línea que la separa solo sale cuando hay contenido escondido en ese lado.
 */
const stickyClass: Record<StickySide, string> = {
    left: 'sticky left-0 z-1 bg-inherit after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:hidden after:w-px after:bg-border group-data-hidden-left/scroll:after:block in-aria-selected:shadow-[inset_3px_0_0_var(--ring)]',
    right: 'sticky right-0 z-1 bg-inherit after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:hidden after:w-px after:bg-border group-data-hidden-right/scroll:after:block',
};

/**
 * Mira si la tabla se sale de su contenedor. Marca en él `data-hidden-left` y `data-hidden-right`
 * (hay columnas escondidas en ese lado) sin volver a pintar en cada scroll.
 *
 * @returns La ref del contenedor y si hay scroll horizontal.
 */
function useHorizontalScroll() {
    const ref = React.useRef<HTMLDivElement>(null);
    const [scrollable, setScrollable] = React.useState(false);
    React.useEffect(() => {
        const box = ref.current;
        if (!box) return;
        /** Actualiza si la tabla se puede desplazar en horizontal. */
        const update = () => {
            const max = box.scrollWidth - box.clientWidth;
            box.toggleAttribute('data-hidden-left', box.scrollLeft > 1);
            box.toggleAttribute('data-hidden-right', box.scrollLeft < max - 1);
            setScrollable(max > 1);
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(box);
        if (box.firstElementChild) observer.observe(box.firstElementChild);
        box.addEventListener('scroll', update, { passive: true });
        return () => {
            observer.disconnect();
            box.removeEventListener('scroll', update);
        };
    }, []);
    return { ref, scrollable };
}

/**
 * Tabla de datos (Figma: Table). Es una tabla a cualquier ancho: si no cabe, se desplaza en
 * horizontal dentro de su contenedor, que entonces recibe el foco para moverla con el teclado. Las
 * columnas con `sticky` (el ID y las Acciones) se quedan fijas.
 *
 * Con `table-fixed`, pon también un ancho mínimo (`min-w-*`): sin él, la columna sin ancho se
 * encoge hasta 0 antes de que aparezca el scroll.
 *
 * Las cifras llevan `tabular-nums` en `TableCell` con `numeric`.
 *
 * @example
 * <Table className="min-w-160">
 *     <TableHeader><TableRow><TableHead sticky="left">Pedido</TableHead></TableRow></TableHeader>
 *     <TableBody><TableRow><TableCell sticky="left">#1024</TableCell></TableRow></TableBody>
 * </Table>
 */
const Table = React.forwardRef<
    HTMLTableElement,
    React.HTMLAttributes<HTMLTableElement> & {
        /** Densidad de las filas (Figma: Data Cell size): `sm` 44 px y 14 px, `xs` 40 px y 12 px. */
        size?: 'xs' | 'sm';
        /** Borde y esquinas redondeadas alrededor de la tabla. Quítalo si va dentro de otro panel o sin marco (el carrito). */
        bordered?: boolean;
        /** Pie bajo la tabla, para la paginación en talla `sm` (Figma: showFooter). */
        footer?: React.ReactNode;
    }
>(({ className, size = 'sm', bordered = true, footer, ...props }, ref) => {
    const { ref: scrollRef, scrollable } = useHorizontalScroll();
    return (
        <div
            ref={scrollRef}
            role={scrollable ? 'group' : undefined}
            aria-label={
                scrollable ? (props['aria-label'] ?? 'Tabla con scroll horizontal') : undefined
            }
            tabIndex={scrollable ? 0 : undefined}
            className={cn(
                'group/scroll relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                bordered && 'rounded-sm border',
            )}
        >
            <table
                ref={ref}
                data-size={size}
                className={cn(
                    'group/table w-full caption-bottom text-sm data-[size=xs]:text-xs',
                    className,
                )}
                {...props}
            />
            {footer && (
                <div className="sticky left-0 border-t bg-background px-inset-md py-inset-xs">
                    {footer}
                </div>
            )}
        </div>
    );
});
Table.displayName = 'Table';

/** Cabecera (`thead`). */
const TableHeader = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <thead ref={ref} className={cn('bg-muted [&_tr]:border-b', className)} {...props} />
));
TableHeader.displayName = 'TableHeader';

/** Cuerpo (`tbody`). `striped` alterna el fondo de las filas pares. */
const TableBody = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement> & { striped?: boolean }
>(({ className, striped = false, ...props }, ref) => (
    <tbody
        ref={ref}
        className={cn(
            '[&_tr:last-child]:border-0',
            striped && '[&_tr:nth-child(even):not([aria-selected=true]):not(:hover)]:bg-muted',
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
    <tfoot ref={ref} className={cn('border-t bg-muted font-medium', className)} {...props} />
));
TableFooter.displayName = 'TableFooter';

/**
 * Fila. Con `aria-selected` se marca con fondo y un borde izquierdo de 3 px
 * (el estado no depende solo del color).
 */
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
    ({ className, ...props }, ref) => (
        <tr
            ref={ref}
            className={cn(
                'border-b bg-background transition-colors hover:bg-accent aria-selected:bg-brand-subtle aria-selected:shadow-[inset_3px_0_0_var(--ring)]',
                className,
            )}
            {...props}
        />
    ),
);
TableRow.displayName = 'TableRow';

/** Propiedades de `TableHead`. */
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
    /** Deja la columna fija a ese lado cuando la tabla se desplaza. Ponlo también en sus celdas. */
    sticky?: StickySide;
}

/** Clase de alineación de las celdas. */
const alignClass = { left: 'text-left', center: 'text-center', right: 'text-right' };

/**
 * Celda de cabecera (`th`). Con `sort` y `onSort` se convierte en un botón que ordena
 * y pone `aria-sort` en la celda.
 */
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
    ({ className, sort, onSort, align = 'left', sticky, children, ...props }, ref) => {
        const SortIcon =
            sort === 'ascending'
                ? ArrowUpNarrowWide
                : sort === 'descending'
                  ? ArrowDownWideNarrow
                  : ArrowUpDown;
        return (
            <th
                ref={ref}
                scope="col"
                aria-sort={sort && sort !== 'none' ? sort : undefined}
                className={cn(
                    'h-control-md px-inset-md align-middle text-xs font-medium whitespace-nowrap text-foreground aria-selected:bg-brand-subtle [&:has([role=checkbox])]:w-10',
                    alignClass[align],
                    sticky && stickyClass[sticky],
                    className,
                )}
                {...props}
            >
                {sort ? (
                    <button
                        type="button"
                        onClick={onSort}
                        className="flex w-full cursor-pointer items-center gap-gap-xs rounded-xs hover:bg-accent"
                    >
                        <span className={cn('flex-1 truncate', alignClass[align])}>{children}</span>
                        <SortIcon
                            aria-hidden="true"
                            className="size-icon-xs shrink-0 text-muted-foreground"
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
 * `align` cambia la alineación y `emphasis` pone el texto en semibold (Figma: emphasis).
 */
const TableCell = React.forwardRef<
    HTMLTableCellElement,
    React.TdHTMLAttributes<HTMLTableCellElement> & {
        numeric?: boolean;
        align?: 'left' | 'center' | 'right';
        emphasis?: boolean;
        /** Sin dato: muestra «—» atenuado (Figma: type=empty). */
        empty?: boolean;
        /** Deja la columna fija a ese lado cuando la tabla se desplaza. Ponlo también en su cabecera. */
        sticky?: StickySide;
    }
>(({ className, numeric = false, align, emphasis, empty, sticky, children, ...props }, ref) => (
    <td
        ref={ref}
        className={cn(
            'h-control-lg px-inset-md py-inset-sm align-middle group-data-[size=xs]/table:h-control-md group-data-[size=xs]/table:py-inset-xs',
            numeric && 'text-right tabular-nums',
            align && alignClass[align],
            emphasis && 'font-semibold',
            empty && 'font-normal text-muted-foreground',
            sticky && stickyClass[sticky],
            className,
        )}
        {...props}
    >
        {empty ? '—' : children}
    </td>
));
TableCell.displayName = 'TableCell';

/**
 * Fila de estado vacío (Figma: Table state=empty). Ocupa todas las columnas.
 *
 * @example
 * <TableBody><TableEmpty colSpan={4}><EmptyState bordered={false} size="compact" title="Sin pedidos" /></TableEmpty></TableBody>
 */
function TableEmpty({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-0 py-inset-xl text-center">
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
    return (
        <>
            {Array.from({ length: rows }, (_, r) => (
                <tr key={r} aria-hidden="true" className="border-b bg-background last:border-0">
                    {Array.from({ length: columns }, (_, c) => (
                        <td
                            key={c}
                            className="h-control-lg px-inset-md group-data-[size=xs]/table:h-control-md"
                        >
                            <Skeleton variant="text" className="h-3 w-24 max-w-full" />
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
}

/**
 * Ancho de la columna «Acciones», el mismo en todas las tablas: 100 px (Figma) y 88 px en móvil, para
 * dejar más sitio al resto. Va en el `<colgroup>`. Otra columna debe quedar sin ancho y llevarse lo
 * que sobre; si todas lo tienen, el navegador las estira y esta deja de medir lo mismo.
 *
 * @example
 * <colgroup><col className="w-24" /><col /><TableActionsCol /></colgroup>
 */
function TableActionsCol({ className }: { className?: string }) {
    return <col className={cn('w-22 md:w-25', className)} />;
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
    TableActionsCol,
};
