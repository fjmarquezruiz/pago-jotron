import Link from 'next/link';
import { SquarePen } from 'lucide-react';
import { AdminRowMenu, type AdminRowStatus } from '@/components/admin/admin-row-menu';
import { IconButton } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

/** Una columna de `AdminValuesTable`. */
export interface AdminValuesColumn<Row> {
    /** Clave única de la columna. */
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
    /** Es el nombre de la fila: enlaza a `nameHref` o, sin él, hace lo mismo que Editar. */
    isName?: boolean;
}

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
    /** Ancho de la columna «Acciones» como clase de Tailwind; por defecto `w-25` (100 px). */
    actionsWidth?: string;
}

/**
 * Tabla genérica de los listados del catálogo y de los envíos (Figma: wineries-table de
 * wineries-list). Cabecera de 12 px sobre fondo `muted`, filas de 40 px, ID en negrita, el nombre
 * (`isName`) enlazado y una última columna «Acciones» de 100 px, a la derecha.
 *
 * Patrón de acciones por fila: con dos o más, todas en el menú ⋯ (Editar, separador, estado y
 * Eliminar); con una sola (Editar) no hay menú: basta el enlace del nombre a la ficha o, si se
 * edita en un modal (`onEdit`), un botón con el icono de Editar. Si ninguna fila necesita menú ni
 * botón, la columna «Acciones» no se pinta.
 *
 * En móvil cada fila pasa a una ficha de lista: la primera columna en negrita y las demás debajo
 * con su cabecera.
 *
 * @example
 * <AdminValuesTable rows={wineries} getRowKey={(w) => w.id} getRowName={(w) => w.name}
 *     editHref={(w) => `/admin/bodegas/${w.id}`}
 *     columns={[
 *         { key: 'id', header: 'ID', width: 'w-27.5', strong: true, cell: (w) => entityNumber('WIN', w.id) },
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
    actionsWidth = 'w-25',
}: AdminValuesTableProps<Row>) {
    const linkClass =
        'cursor-pointer text-left hover:underline max-md:inline-flex max-md:min-h-control-lg max-md:items-center';

    const content = (column: AdminValuesColumn<Row>, row: Row) => {
        const cell = column.cell(row);
        if (!column.isName) return cell;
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
                <SquarePen aria-hidden="true" className="size-3.5" />
            </IconButton>
        ) : null;
    };
    const hasActions = rows.some((row) => actions(row) !== null);

    const [first, ...others] = columns;
    return (
        <>
            <ul className="flex flex-col rounded-sm border md:hidden">
                {rows.map((row) => (
                    <li
                        key={getRowKey(row)}
                        className="flex flex-col gap-gap-xs border-b p-inset-md text-xs last:border-b-0"
                    >
                        <span className="flex items-center justify-between gap-gap-sm">
                            <span className="font-semibold">{content(first, row)}</span>
                            {hasActions && (
                                <span className="flex items-center">{actions(row)}</span>
                            )}
                        </span>
                        {others.map((column) => (
                            <span
                                key={column.key}
                                className="flex items-center justify-between gap-gap-sm"
                            >
                                <span className="text-muted-foreground">{column.header}</span>
                                <span>{content(column, row)}</span>
                            </span>
                        ))}
                    </li>
                ))}
            </ul>
            <div className="hidden md:block">
                <Table stacked size="xs" className="table-fixed">
                    <colgroup>
                        {columns.map((column) => (
                            <col key={column.key} className={column.width} />
                        ))}
                        {hasActions && <col className={actionsWidth} />}
                    </colgroup>
                    <TableHeader>
                        <TableRow className="bg-transparent hover:bg-transparent">
                            {columns.map((column) => (
                                <TableHead key={column.key} align={column.align}>
                                    {column.header}
                                </TableHead>
                            ))}
                            {hasActions && <TableHead align="right">Acciones</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={getRowKey(row)}>
                                {columns.map((column) => (
                                    <TableCell
                                        key={column.key}
                                        label={column.header}
                                        align={column.align}
                                        className={cn('truncate', column.strong && 'font-semibold')}
                                    >
                                        {content(column, row)}
                                    </TableCell>
                                ))}
                                {hasActions && (
                                    <TableCell label="Acciones" align="right">
                                        <div className="flex items-center justify-end gap-gap-2xs">
                                            {actions(row)}
                                        </div>
                                    </TableCell>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}
