'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { MoreHorizontal } from 'lucide-react';
import {
    AdminStatusDialog,
    useAdminStatusTarget,
    type AdminStatusSteps,
} from '@/components/admin/admin-status-dialog';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/** Una acción de fila: un enlace (`href`) o un botón (`onSelect`). */
export interface AdminRowAction {
    /** Texto de la acción: «Editar», «Ver», «Eliminar». */
    label: string;
    /** Ruta a la que lleva. */
    href?: string;
    /** El `href` es un archivo (la factura): enlace normal, sin el enrutador de Next. */
    file?: boolean;
    /** Lo que hace, si no es un enlace. */
    onSelect?: () => void;
    destructive?: boolean;
}

/** La acción de estado de una fila, que siempre abre su modal de confirmación. */
export interface AdminRowStatus {
    /** La fila está activa (A la venta, Activo). */
    active: boolean;
    /** Texto de la acción que activa la fila: «Poner a la venta», «Reactivar». */
    onLabel: string;
    /** Texto de la acción que desactiva la fila: «Bloquear ventas», «Desactivar». */
    offLabel: string;
    steps: AdminStatusSteps;
    /** Pide el cambio al servidor; ver `AdminStatusDialogProps.onChange`. */
    onChange: (nextIsOn: boolean) => Promise<boolean>;
}

/**
 * Las entradas del menú de una fila, en el orden del panel: primero la acción principal (Editar o
 * Ver), luego un separador y después la de estado y las demás (Factura, Eliminar).
 *
 * @param primary - Editar o Ver.
 * @param rest - Las demás acciones, ya en orden.
 * @returns Las entradas; `'separator'` marca dónde va la línea.
 *
 * @example
 * rowMenuEntries({ label: 'Editar' }, [{ label: 'Desactivar' }]);
 * // [{ label: 'Editar' }, 'separator', { label: 'Desactivar' }]
 */
export function rowMenuEntries(
    primary: AdminRowAction,
    rest: readonly AdminRowAction[],
): (AdminRowAction | 'separator')[] {
    return rest.length > 0 ? [primary, 'separator', ...rest] : [primary];
}

/** Una entrada del menú: enlace de Next, enlace a archivo o botón. */
function Entry({ action }: { action: AdminRowAction }) {
    const variant = action.destructive ? 'destructive' : 'default';
    if (!action.href)
        return (
            <DropdownMenuItem variant={variant} onSelect={action.onSelect}>
                {action.label}
            </DropdownMenuItem>
        );
    return (
        <DropdownMenuItem asChild variant={variant}>
            {action.file ? (
                <a href={action.href}>{action.label}</a>
            ) : (
                <Link href={action.href}>{action.label}</Link>
            )}
        </DropdownMenuItem>
    );
}

/** Propiedades de `AdminRowMenu`. */
export interface AdminRowMenuProps {
    /** Nombre de la fila, para el `aria-label` del botón («Acciones de Bodegas Lustau»). */
    name: string;
    /** Editar o Ver. */
    primary: AdminRowAction;
    status?: AdminRowStatus;
    /** Acciones que van detrás de la de estado: Factura, Eliminar. */
    extra?: readonly AdminRowAction[];
}

/**
 * Menú ⋯ de una fila de tabla del panel, para las filas con dos o más acciones (con una sola no se
 * usa: basta el enlace del nombre o un botón con texto). No está en Figma (las tablas del diseño
 * traen lápiz y papelera): se compone con los componentes de `ui` a la medida de los botones del
 * panel (`icon-xxs`, icono de 14 px). El botón es un `button` real con `aria-label`, se abre con
 * Intro, Espacio o flecha abajo y las flechas recorren las acciones; va fuera de cualquier enlace
 * de la fila.
 *
 * @example
 * <AdminRowMenu name={row.name} primary={{ label: 'Editar', href }}
 *     status={{ active: !row.isBlocked, onLabel: 'Poner a la venta',
 *         offLabel: 'Bloquear ventas', steps, onChange: (on) => save(row.id, !on) }} />
 */
export function AdminRowMenu({ name, primary, status, extra = [] }: AdminRowMenuProps) {
    const { target, ask, close } = useAdminStatusTarget();
    const statusAction: AdminRowAction[] = status
        ? [
              {
                  label: status.active ? status.offLabel : status.onLabel,
                  onSelect: () => ask(status.active ? 'off' : 'on'),
              },
          ]
        : [];
    const entries = rowMenuEntries(primary, [...statusAction, ...extra]);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xxs"
                        aria-label={`Acciones de ${name}`}
                    >
                        <MoreHorizontal aria-hidden="true" className="size-3.5" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {entries.map((entry, index) => (
                        <Fragment key={entry === 'separator' ? index : entry.label}>
                            {entry === 'separator' ? (
                                <DropdownMenuSeparator />
                            ) : (
                                <Entry action={entry} />
                            )}
                        </Fragment>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
            {status && (
                <AdminStatusDialog
                    target={target}
                    onClose={close}
                    steps={status.steps}
                    onChange={status.onChange}
                />
            )}
        </>
    );
}
