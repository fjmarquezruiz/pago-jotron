import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * "Ver todo" de la cabecera de un carrusel. Como en el diseño, no sale por debajo de 640 px; de
 * 640 a 1279 px es un botón sin borde de 40 px y desde 1280 px, con borde y de 48 px.
 *
 * @param props.href - Destino del enlace.
 *
 * @example
 * <ShopCarousel title="Más vendidos" action={<CarouselViewAll href="/productos" />}>…</ShopCarousel>
 */
export function CarouselViewAll({ href }: { href: string }) {
    return (
        <Button
            asChild
            variant="outline"
            size="lg"
            className="hidden h-control-md border-transparent px-inset-lg text-sm sm:inline-flex xl:h-control-lg xl:border-input xl:px-inset-xl xl:text-base"
        >
            <Link href={href}>Ver todo</Link>
        </Button>
    );
}
