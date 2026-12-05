import { ProductPageSkeleton } from '@/components/shop/product-skeleton';
import { SiteHeader } from '@/components/shop/site-header';

/**
 * Carga de la ficha `/productos/[slug]`: la cabecera del sitio es la de verdad y debajo, un
 * esqueleto con la forma de la ficha. El del listado vive en el grupo `(listado)` para que la ficha
 * no lo herede: en producción, Next precarga cada enlace hasta su primer `loading.tsx` y al hacer
 * clic se vería un instante la carga del catálogo.
 */
export default function ProductLoading() {
    return (
        <>
            <SiteHeader />
            <ProductPageSkeleton />
        </>
    );
}
