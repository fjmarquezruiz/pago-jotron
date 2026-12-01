'use client';

import { useRouter } from 'next/navigation';
import type { AdminSalesStepsProps } from '@/components/admin/admin-sales-toggle';
import { setProductBlockedRequest } from '@/components/admin/products/product-requests';
import { SalesBlockOrders } from '@/components/admin/sales-block-orders';
import { toast } from '@/components/ui/toast';

/**
 * Textos del modal de Estado de venta de un producto, los mismos en la ficha y en el menú ⋯ de la
 * tabla.
 *
 * @param product - `id`, `name` y bodega (`winery`) del producto.
 */
export function productSalesProps(product: {
    id: number;
    name: string;
    winery: string;
}): AdminSalesStepsProps {
    return {
        noun: 'producto',
        article: 'El',
        name: product.name,
        context: `de ${product.winery}`,
        blockExtra: (
            <SalesBlockOrders url={`/api/admin/productos/${product.id}/estado`} scope="product" />
        ),
    };
}

/**
 * Función que bloquea o pone a la venta un producto (`PATCH /api/admin/productos/[id]/estado`),
 * avisa con un toast y refresca la página. Devuelve `true` si se guardó; un 409 (bodega o D.O.
 * bloqueada) sale en el toast con su motivo.
 */
export function useProductSalesChange() {
    const router = useRouter();
    return async (id: number, isBlocked: boolean): Promise<boolean> => {
        const outcome = await setProductBlockedRequest(id, isBlocked);
        if (outcome.kind === 'saved') {
            toast.success(isBlocked ? 'Ventas bloqueadas' : 'Producto a la venta');
            router.refresh();
            return true;
        }
        toast.error(
            outcome.kind === 'rejected'
                ? outcome.message
                : 'No se ha podido cambiar el estado. Inténtalo de nuevo.',
        );
        return false;
    };
}
