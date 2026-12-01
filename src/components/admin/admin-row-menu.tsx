'use client';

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
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface AdminRowStatusMenuProps {
    /** Nombre de la fila, para el `aria-label` del botón («Más acciones de Bodegas Lustau»). */
    name: string;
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
 * Menú de acciones ⋯ de una fila de tabla del panel, con la acción de estado que abre el modal de
 * confirmación. No está en Figma (las tablas del diseño solo traen lápiz y papelera): se compone
 * con los componentes de `ui` a la medida de los botones vecinos (`icon-xxs`, icono de 14 px). El
 * botón es un `button` real con `aria-label`, se abre con Intro, Espacio o flecha abajo y las
 * flechas recorren las acciones; va fuera de cualquier enlace de la fila.
 *
 * @example
 * <AdminRowStatusMenu name={row.name} active={!row.isBlocked} onLabel="Poner a la venta"
 *     offLabel="Bloquear ventas" steps={steps} onChange={(on) => save(row.id, !on)} />
 */
export function AdminRowStatusMenu({
    name,
    active,
    onLabel,
    offLabel,
    steps,
    onChange,
}: AdminRowStatusMenuProps) {
    const { target, ask, close } = useAdminStatusTarget();

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xxs"
                        aria-label={`Más acciones de ${name}`}
                    >
                        <MoreHorizontal aria-hidden="true" className="size-3.5" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => ask(active ? 'off' : 'on')}>
                        {active ? offLabel : onLabel}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <AdminStatusDialog target={target} onClose={close} steps={steps} onChange={onChange} />
        </>
    );
}
