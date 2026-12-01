'use client';

import { useRouter } from 'next/navigation';
import { Strong } from '@/components/admin/admin-dialog-frame';
import { denominationRequest } from '@/components/admin/denominations/denomination-requests';
import type { AdminSalesStepsProps } from '@/components/admin/admin-sales-toggle';
import { SalesBlockOrders } from '@/components/admin/sales-block-orders';
import { toast } from '@/components/ui/toast';

/**
 * Textos del modal de Estado de venta de una denominación de origen (Figma:
 * admin-modal-block-sales-do), los mismos en la ficha y en el menú ⋯ de la tabla.
 *
 * @param denomination - `id` y `name` de la denominación.
 */
export function denominationSalesProps(denomination: {
    id: number;
    name: string;
}): AdminSalesStepsProps {
    return {
        noun: 'denominación de origen',
        article: 'La',
        name: denomination.name,
        blockTitle: '¿Bloquear las ventas de la denominación?',
        blockConfirmLabel: 'Bloquear ventas',
        blockBody: (
            <>
                <p>
                    Vas a bloquear las ventas de la <Strong>D.O. {denomination.name}</Strong>. Sus
                    vinos y pasas dejarán de venderse en la tienda de inmediato.
                </p>
                <p>
                    Las bodegas no se bloquean: sus productos de otras denominaciones se siguen
                    vendiendo.
                </p>
            </>
        ),
        blockExtra: (
            <SalesBlockOrders
                url={`/api/admin/denominaciones/${denomination.id}/ventas`}
                scope="denomination"
            />
        ),
    };
}

/**
 * Función que bloquea o pone a la venta una denominación (`PATCH
 * /api/admin/denominaciones/[id]/ventas`), avisa con un toast y refresca la página. Devuelve `true`
 * si se guardó; un 409 (bodega bloqueada) sale en el toast con su motivo.
 */
export function useDenominationSalesChange() {
    const router = useRouter();
    return async (id: number, isBlocked: boolean): Promise<boolean> => {
        const outcome = await denominationRequest(
            `/api/admin/denominaciones/${id}/ventas`,
            'PATCH',
            {
                isBlocked,
            },
        );
        if (outcome.kind === 'ok') {
            toast.success(isBlocked ? 'Ventas bloqueadas' : 'Denominación a la venta');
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
