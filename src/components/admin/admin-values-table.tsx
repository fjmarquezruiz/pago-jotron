import Link from 'next/link';
import { SquarePen } from 'lucide-react';
import { AdminRowMenu, type AdminRowStatus } from '@/components/admin/admin-row-menu';
import { IconButton } from '@/components/ui/button';
import {
    Table,
    TableActionsCol,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

/** Una columna de `AdminValuesTable`. */
export interface AdminValuesColumn<Row> {
    /** Clave única de la columna. La `id` se queda fija a la izquierda cuando la tabla se desplaza. */
    key: string;
    /** Cabecera. */
    header: string;
    /** Ancho de escritorio como clase de Tailwind (`w-27.5`); sin él, la columna ocupa el resto. */
    width?: string;
    align?: 'left' | 'center' | 'right';
    /** Celda de la fila. */
    cell: (row: Row) => React.ReactNode;
    /** Texto de la celda en negrita (el ID, en Figma). */
    strong?: boolean;
    /**
     * Es el nombre de la fila: enlaza a `nameHref` o, sin él, hace lo mismo que Editar. La columna
     * `id` se comporta igual sin necesidad de marcarla.
     */
    isName?: boolean;
    /** El texto largo pasa a otra línea en vez de cortarse con «…». */
    wrap?: boolean;
}

/** Propiedades de `AdminValuesTable`. */
export interface AdminValuesTableProps<Row> {
    rows: readonly Row[];
    columns: readonly AdminValuesColumn<Row>[];
    /** Clave única de la fila (su id). */
    getRowKey: (row: Row) => string | number;
    /** Nombre de la fila para el `aria-label` del menú («Acciones de Bodegas Lustau»). */
    getRowName: (row: Row) => string;
    /** Adónde lleva Editar. Los valores que se editan en un modal usan `onEdit`. */
    editHref?: (row: Row) => string;
    /** Abre el modal de edición (uvas, tipologías y envíos), en vez de ir a una página. */
    onEdit?: (row: Row) => void;
    /** Ficha a la que lleva el nombre cuando no es donde se edita (uvas). */
    nameHref?: (row: Row) => string;
    /** Pide borrar la fila. Solo para valores sin uso; sin esto no hay «Eliminar». */
    onDelete?: (row: Row) => void;
    /** Para ocultar «Eliminar» en una fila concreta (el valor está en uso): no se borra. */
    canDelete?: (row: Row) => boolean;
    /** Acción de estado de la fila; `null` si no la tiene (sin permiso). */
    status?: (row: Row) => AdminRowStatus | null;
    /**
     * Ancho mínimo de la tabla como clase de Tailwind. Hace falta si los anchos fijos pueden llenar
     * la pantalla: la columna sin ancho se quedaría a 0. Por debajo, la tabla se desplaza.
     */
    minWidth?: string;
}

/** El ID se queda fijo a la izquierda. */
const stickySide = (column: { key: string }) => (column.key === 'id' ? 'left' : undefined);

/**
 * Tabla genérica de los listados del catálogo y de los envíos (Figma: wineries-table de
 * wineries-list). Cabecera de 12 px sobre fondo `muted`, filas de 40 px, ID en negrita, el nombre
 * (`isName`) enlazado y una última columna «Acciones» de 100 px, a la derecha.
 *
 * Patrón de acciones por fila: con dos o más, todas en el menú ⋯ (Editar, separador, estado y
 * Eliminar). Con una sola (Editar) no hay menú: basta el enlace del nombre a la ficha o, si se
 * edita en un modal (`onEdit`), un botón con el icono de Editar. Si ninguna fila necesita menú ni
 * botón, la columna «Acciones» no se pinta.
 *
 * Si no cabe, la tabla se desplaza en horizontal con el ID y las Acciones fijos, también en móvil.
 *
 * @example
 * <AdminValuesTable rows={wineries} getRowKey={(w) => w.id} getRowName={(w) => w.name}
 *     editHref={(w) => `/admin/bodegas/${w.id}`}
 *     columns={[
 *         { key: 'id', header: 'ID', width: 'w-28 md:w-32', strong: true, cell: (w) => entityNumber('WIN', w.id) },
 *         { key: 'name', header: 'Bodega', isName: true, cell: (w) => w.name },
 *     ]} />
 */
export function AdminValuesTable<Row>({
    rows,
    columns,
    getRowKey,
    getRowName,
    editHref,
    onEdit,
    nameHref,
    onDelete,
    canDelete = () => true,
    status,
    minWidth,
}: AdminValuesTableProps<Row>) {
    const linkClass =
        'cursor-pointer text-left hover:underline max-md:inline-flex max-md:min-h-control-lg max-md:items-center';

    /** Contenido de una celda según su columna. */
    const content = (column: AdminValuesColumn<Row>, row: Row) => {
        const cell = column.cell(row);
        if (!column.isName && column.key !== 'id') return cell;
        const href = (nameHref ?? editHref)?.(row);
        if (href)
            return (
                <Link href={href} className={linkClass}>
                    {cell}
                </Link>
            );
        return onEdit ? (
            <button type="button" className={linkClass} onClick={() => onEdit(row)}>
                {cell}
            </button>
        ) : (
            cell
        );
    };

    /** Acciones disponibles para una fila. */
    const actions = (row: Row) => {
        const rowStatus = status?.(row) ?? undefined;
        const deletable = onDelete && canDelete(row);
        const edit = editHref
            ? { label: 'Editar', href: editHref(row) }
            : onEdit && { label: 'Editar', onSelect: () => onEdit(row) };
        if (!edit) return null;
        if (rowStatus || deletable)
            return (
                <AdminRowMenu
                    name={getRowName(row)}
                    primary={edit}
                    status={rowStatus}
                    extra={
                        deletable
                            ? [
                                  {
                                      label: 'Eliminar',
                                      destructive: true,
                                      onSelect: () => onDelete(row),
                                  },
                              ]
                            : []
                    }
                />
            );
        // Una sola acción: la cubre el enlace del nombre. Si se edita en un modal (no hay enlace a la
        // edición), queda además un botón de icono para que se vea.
        return onEdit && !editHref ? (
            <IconButton
                type="button"
                variant="ghost"
                size="xxs"
                aria-label={`Editar ${getRowName(row)}`}
                onClick={() => onEdit(row)}
            >
                <SquarePen aria-hidden="true" />
            </IconButton>
        ) : null;
    };
    const hasActions = rows.some((row) => actions(row) !== null);

    return (
        <Table size="xs" className={cn('table-fixed', minWidth)}>
            <colgroup>
                {columns.map((column) => (
                    <col key={column.key} className={column.width} />
                ))}
                {hasActions && <TableActionsCol />}
            </colgroup>
            <TableHeader>
                <TableRow className="bg-inherit hover:bg-inherit">
                    {columns.map((column) => (
                        <TableHead
                            key={column.key}
                            align={column.align}
                            sticky={stickySide(column)}
                        >
                            {column.header}
                        </TableHead>
                    ))}
                    {hasActions && (
                        <TableHead sticky="right" align="right">
                            Acciones
                        </TableHead>
                    )}
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row) => (
                    <TableRow key={getRowKey(row)}>
                        {columns.map((column) => (
                            <TableCell
                                key={column.key}
                                align={column.align}
                                sticky={stickySide(column)}
                                className={cn(
                                    !column.wrap && 'truncate',
                                    column.strong && 'font-semibold',
                                )}
                            >
                                {content(column, row)}
                            </TableCell>
                        ))}
                        {hasActions && (
                            <TableCell sticky="right" align="right">
                                <div className="flex items-center justify-end gap-gap-2xs">
                                    {actions(row)}
                                </div>
                            </TableCell>
                        )}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
