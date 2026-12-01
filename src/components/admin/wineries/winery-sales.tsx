'use client';

import { useRouter } from 'next/navigation';
import { Strong } from '@/components/admin/admin-dialog-frame';
import type { AdminSalesStepsProps } from '@/components/admin/admin-sales-toggle';
import { SalesBlockOrders } from '@/components/admin/sales-block-orders';
import { wineryRequest } from '@/components/admin/wineries/winery-requests';
import { toast } from '@/components/ui/toast';

/**
 * Textos del modal de Estado de venta de una bodega (Figma: admin-modal-block-sales-bodega), los
 * mismos en la ficha y en el menú ⋯ de la tabla.
 *
 * @param winery - `id` y `name` de la bodega.
 */
export function winerySalesProps(winery: { id: number; name: string }): AdminSalesStepsProps {
    return {
        noun: 'bodega',
        article: 'La',
        name: winery.name,
        blockTitle: '¿Bloquear ventas de la bodega?',
        blockConfirmLabel: 'Bloquear ventas',
        blockBody: (
            <p>
                Vas a bloquear las ventas de <Strong>{winery.name}</Strong>. Sus productos dejarán
                de estar a la venta en la tienda de inmediato.
            </p>
        ),
        blockExtra: (
            <SalesBlockOrders url={`/api/admin/bodegas/${winery.id}/ventas`} scope="winery" />
        ),
    };
}

/**
 * Función que bloquea o pone a la venta una bodega (`PATCH /api/admin/bodegas/[id]/ventas`), avisa
 * con un toast y refresca la página. Devuelve `true` si se guardó.
 */
export function useWinerySalesChange() {
    const router = useRouter();
    return async (id: number, isBlocked: boolean): Promise<boolean> => {
        const outcome = await wineryRequest(`/api/admin/bodegas/${id}/ventas`, 'PATCH', {
            isBlocked,
        });
        if (outcome.kind === 'ok') {
            toast.success(isBlocked ? 'Ventas bloqueadas' : 'Bodega a la venta');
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
