import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * "Ver todo" de la cabecera de un carrusel. Como en el diseño, no sale por debajo de 640 px. Es un
 * botón con borde de 44 px en todos los anchos (en Figma, sin borde bajo 1280 px).
 *
 * @param props.href - Destino del enlace.
 *
 * @example
 * <ShopCarousel title="Más vendidos" action={<CarouselViewAll href="/productos" />}>…</ShopCarousel>
 */
export function CarouselViewAll({ href }: { href: string }) {
    return (
        <Button asChild variant="outline" size="lg" className="hidden sm:inline-flex">
            <Link href={href}>Ver todo</Link>
        </Button>
    );
}
