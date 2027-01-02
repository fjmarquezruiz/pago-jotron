'use client';

import { useId } from 'react';
import {
    AdminStatusDialog,
    useAdminStatusTarget,
    type AdminStatusSteps,
} from '@/components/admin/admin-status-dialog';
import { Switch } from '@/components/ui/switch';

/** Propiedades de `AdminStatusToggle`. */
export interface AdminStatusToggleProps {
    /** Encendido = activo (A la venta, Activo). */
    checked: boolean;
    /** La insignia de estado que va junto al interruptor. */
    badge: React.ReactNode;
    steps: AdminStatusSteps;
    /** Pide el cambio al servidor; ver `AdminStatusDialogProps.onChange`. */
    onChange: (nextIsOn: boolean) => Promise<boolean>;
    /** Sin permiso o mientras se carga. */
    disabled?: boolean;
    /**
     * Se llama antes de abrir el modal; si devuelve `false` no se abre (el aviso de «último
     * administrador» lo enseña quien llama).
     */
    beforeAsk?: (nextIsOn: boolean) => boolean;
}

/**
 * Patrón de estado de las fichas y formularios del panel (Figma: admin-product-edit, la etiqueta
 * «Estado» + Switch + Badge de 24 px de alto). El interruptor no se mueve solo: SIEMPRE abre el
 * modal de confirmación, en los dos sentidos, y solo cambia cuando el servidor confirma y la
 * página se refresca.
 *
 * @example
 * <AdminStatusToggle checked={user.isActive} badge={<UserStatusBadge isActive={user.isActive} />}
 *     steps={steps} onChange={(on) => save(on)} />
 */
export function AdminStatusToggle({
    checked,
    badge,
    steps,
    onChange,
    disabled = false,
    beforeAsk,
}: AdminStatusToggleProps) {
    const { target, ask, close } = useAdminStatusTarget();
    const labelId = useId();

    return (
        <>
            <div className="flex h-6 items-center gap-gap-xs">
                <span id={labelId} className="text-xs font-medium">
                    Estado
                </span>
                <Switch
                    size="md"
                    variant="outline"
                    aria-labelledby={labelId}
                    checked={checked}
                    disabled={disabled}
                    onCheckedChange={(next) => {
                        if (beforeAsk && !beforeAsk(next)) return;
                        ask(next ? 'on' : 'off');
                    }}
                />
                {badge}
            </div>
            <AdminStatusDialog target={target} onClose={close} steps={steps} onChange={onChange} />
        </>
    );
}
