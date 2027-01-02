'use client';

import { Strong } from '@/components/admin/admin-dialog-frame';
import type { AdminStatusSteps } from '@/components/admin/admin-status-dialog';
import { AdminStatusToggle } from '@/components/admin/admin-status-toggle';
import { Badge } from '@/components/ui/badge';
import { salesStatusLabel } from '@/lib/admin/catalog';

/** Propiedades de `AdminSalesSteps`. */
export interface AdminSalesStepsProps {
    /** Qué se bloquea, en minúscula: «producto», «bodega», «denominación de origen». Va en el título. */
    noun: string;
    /** Artículo de la frase del modal: «El» o «La». */
    article: 'El' | 'La';
    /** Nombre de la fila, en negrita en el modal. */
    name: string;
    /** Complemento de la frase del modal, sin comas, como «de Bodegas Pago de Jotrón» (Figma: admin-confirm-modal-block). */
    context?: string;
    /** Lo que va entre el texto y los botones del modal de bloqueo: el aviso y la tabla de pedidos en curso (`SalesBlockOrders`). Se monta al abrir el modal. */
    blockExtra?: React.ReactNode;
    /** Título del modal de bloqueo; por defecto «Bloquear {noun}». Figma: «¿Bloquear ventas de la bodega?». */
    blockTitle?: string;
    /** Texto del botón de bloquear; por defecto «Bloquear». Figma (bodega, D.O.): «Bloquear ventas». */
    blockConfirmLabel?: string;
    /** Párrafos del modal de bloqueo en lugar de la frase por defecto (la de bodega y D.O. de Figma es más larga). */
    blockBody?: React.ReactNode;
}

/**
 * Los dos modales de Estado de venta (Figma: admin-confirm-modal-block para bloquear; «Poner a la
 * venta» no está en Figma). Los comparten el interruptor de las fichas y el menú ⋯ de las tablas.
 *
 * @param props - Qué se bloquea y los textos del modal de bloqueo.
 */
export function salesStatusSteps({
    noun,
    article,
    name,
    context,
    blockExtra,
    blockTitle,
    blockConfirmLabel,
    blockBody,
}: AdminSalesStepsProps): AdminStatusSteps {
    const subject = (
        <>
            {article} {noun} <Strong>{name}</Strong>
            {context ? `, ${context},` : ''}
        </>
    );
    return {
        on: {
            title: `Poner a la venta ${noun}`,
            confirmLabel: 'Poner a la venta',
            body: <p>{subject} volverá a poder comprarse en la web.</p>,
        },
        off: {
            title: blockTitle ?? `Bloquear ${noun}`,
            confirmLabel: blockConfirmLabel ?? 'Bloquear',
            body: blockBody ?? <p>{subject} dejará de poder comprarse en la web.</p>,
            extra: blockExtra,
        },
    };
}

/** Propiedades de `AdminSalesToggle`. */
export interface AdminSalesToggleProps extends AdminSalesStepsProps {
    /** `is_blocked` actual de la fila. El interruptor está encendido cuando NO está bloqueada. */
    isBlocked: boolean;
    /**
     * Pide el cambio al servidor. Devuelve `true` si se guardó (el modal se cierra) y `false` si
     * falló (el modal sigue abierto y quien llama avisa con un toast). Quien llama hace `router.refresh()`.
     */
    onChange: (nextIsBlocked: boolean) => Promise<boolean>;
    /** Sin permiso (el bloqueo de bodega y D.O. es solo del administrador) o mientras se carga. */
    disabled?: boolean;
}

/**
 * Interruptor de Estado de venta de un producto, bodega o D.O. (Figma: admin-product-edit, la
 * etiqueta «Estado» + Switch + Badge de 24 px de alto), sobre `AdminStatusToggle`. Guarda
 * `is_blocked` al revés: encendido es «A la venta» (insignia verde) y apagado «Ventas bloqueadas»
 * (insignia roja).
 *
 * El interruptor no se mueve hasta que el servidor confirma, y en los dos sentidos abre un modal:
 * el de bloqueo (Figma: admin-confirm-modal-block) y el de «Poner a la venta» (no está en Figma).
 *
 * @example
 * <AdminSalesToggle isBlocked={wine.isBlocked} noun="producto" article="El" name={wine.name}
 *     context={`de ${wine.winery}`} onChange={(blocked) => setBlocked(wine.id, blocked)} />
 */
export function AdminSalesToggle({
    isBlocked,
    onChange,
    disabled,
    ...stepsProps
}: AdminSalesToggleProps) {
    return (
        <AdminStatusToggle
            checked={!isBlocked}
            disabled={disabled}
            badge={
                <Badge tone={isBlocked ? 'destructive' : 'success'} variant="subtle">
                    {salesStatusLabel(isBlocked)}
                </Badge>
            }
            steps={salesStatusSteps(stepsProps)}
            onChange={(nextIsOn) => onChange(!nextIsOn)}
        />
    );
}
