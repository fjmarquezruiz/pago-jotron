'use client';

import { useRouter } from 'next/navigation';
import { Strong } from '@/components/admin/admin-dialog-frame';
import type { AdminStatusSteps } from '@/components/admin/admin-status-dialog';
import { toast } from '@/components/ui/toast';
import { shippingStatusBody } from '@/lib/admin/shipping-types';
import { valueRequest } from '@/lib/admin/value-request';
import type { AdminShippingTypeRow } from '@/lib/db/admin-shipping';

/**
 * Modales de Estado de un tipo de envío, los mismos en el modal de edición (interruptor) y en el
 * menú ⋯ de la tabla. No están en Figma.
 *
 * @param name - Nombre del tipo de envío.
 */
export function shippingStatusSteps(name: string): AdminStatusSteps {
    return {
        on: {
            title: 'Reactivar tipo de envío',
            confirmLabel: 'Reactivar',
            body: (
                <p>
                    El tipo de envío <Strong>{name}</Strong> volverá a ofrecerse en el checkout.
                </p>
            ),
        },
        off: {
            title: 'Desactivar tipo de envío',
            confirmLabel: 'Desactivar',
            body: (
                <p>
                    El tipo de envío <Strong>{name}</Strong> dejará de ofrecerse en el checkout. Los
                    pedidos que ya lo usan no cambian.
                </p>
            ),
        },
    };
}

/**
 * Función que activa o desactiva un tipo de envío (`PATCH /api/admin/envios/[id]` con sus valores
 * guardados), avisa con un toast y refresca la página. Devuelve `true` si se guardó. Un 409 (es el
 * último tipo activo) sale en el toast con su motivo.
 *
 * @param onSaved - Se llama tras guardar, con el nuevo `is_blocked` (el modal de edición actualiza su campo).
 */
export function useShippingStatusChange(onSaved?: (isBlocked: boolean) => void) {
    const router = useRouter();
    return async (row: AdminShippingTypeRow, nextIsActive: boolean): Promise<boolean> => {
        const isBlocked = !nextIsActive;
        const outcome = await valueRequest(
            `/api/admin/envios/${row.id}`,
            'PATCH',
            shippingStatusBody(row, isBlocked),
        );
        if (outcome.kind === 'ok') {
            toast.success(nextIsActive ? 'Tipo de envío reactivado' : 'Tipo de envío desactivado');
            onSaved?.(isBlocked);
            router.refresh();
            return true;
        }
        toast.error(
            outcome.kind === 'rejected'
                ? outcome.message
                : 'No se ha podido guardar el cambio. Inténtalo de nuevo.',
        );
        return false;
    };
}
