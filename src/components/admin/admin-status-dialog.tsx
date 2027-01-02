'use client';

import { useState } from 'react';
import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog';

/** Un sentido del cambio de estado: lo que dice su modal de confirmación. */
export interface AdminStatusStep {
    /** Título del modal: «Poner a la venta producto», «¿Desactivar usuario?». */
    title: string;
    /** Texto del botón de confirmar. */
    confirmLabel: string;
    /** Párrafos del cuerpo. */
    body: React.ReactNode;
    /** Lo que va entre el cuerpo y los botones (aviso y tabla de pedidos en curso). Se monta al abrir. */
    extra?: React.ReactNode;
    /** `destructive` (rojo) o `default` (negro, por defecto). */
    tone?: 'destructive' | 'default';
}

/** Los dos sentidos: `on` deja la fila activa (A la venta, Activo) y `off` la deja inactiva (Ventas bloqueadas, Inactivo). */
export interface AdminStatusSteps {
    on: AdminStatusStep;
    off: AdminStatusStep;
}

/** Hacia dónde va el cambio que se confirma: `on` (activar) u `off` (desactivar). */
export type AdminStatusTarget = 'on' | 'off';

/**
 * Estado del modal de confirmación de un cambio de estado. Lo comparten el interruptor de las
 * fichas y el menú de acciones de las tablas: `target` es `null` con el modal cerrado.
 *
 * @returns `target` y cómo abrirlo (`ask`) y cerrarlo (`close`).
 */
export function useAdminStatusTarget() {
    const [target, setTarget] = useState<AdminStatusTarget | null>(null);
    return { target, ask: setTarget, close: () => setTarget(null) };
}

/** Propiedades de `AdminStatusDialog`. */
export interface AdminStatusDialogProps {
    /** Hacia dónde va el cambio; `null` con el modal cerrado. */
    target: AdminStatusTarget | null;
    /** Cierra el modal (cancelar, X, Esc o al guardar). */
    onClose: () => void;
    steps: AdminStatusSteps;
    /**
     * Pide el cambio al servidor: `true` si ya está atendido y el modal debe cerrarse (se guardó, o
     * quien llama abrió otro aviso) y `false` si falló (el modal sigue abierto y quien llama avisa
     * con un toast). Quien llama hace `router.refresh()`.
     */
    onChange: (nextIsOn: boolean) => Promise<boolean>;
}

/**
 * Modal de confirmación de activar o desactivar algo en el panel (Figma: admin-confirm-modal y
 * admin-confirm-modal-block). Es el único camino para cambiar un estado: lo abren el interruptor
 * de las fichas y el menú ⋯ de las tablas, siempre en los dos sentidos.
 *
 * @example
 * <AdminStatusDialog target={target} onClose={close} steps={steps} onChange={(on) => save(on)} />
 */
export function AdminStatusDialog({ target, onClose, steps, onChange }: AdminStatusDialogProps) {
    const [busy, setBusy] = useState(false);
    const step = steps[target ?? 'off'];

    /** Aplica el cambio de estado confirmado. */
    async function apply() {
        if (busy || target === null) return;
        setBusy(true);
        const done = await onChange(target === 'on');
        setBusy(false);
        if (done) onClose();
    }

    return (
        <AdminConfirmDialog
            open={target !== null}
            onOpenChange={(open) => !open && onClose()}
            title={step.title}
            confirmLabel={step.confirmLabel}
            tone={step.tone ?? 'default'}
            busy={busy}
            onConfirm={() => void apply()}
            extra={step.extra}
        >
            {step.body}
        </AdminConfirmDialog>
    );
}
