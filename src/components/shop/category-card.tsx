import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { cn } from '@/lib/utils';

/** Propiedades de `CategoryCard`. */
export interface CategoryCardProps {
    /** Nombre de la categoría: lo que se pinta abajo a la izquierda. */
    name: string;
    /** Foto de fondo (ruta de `public/` o `public_id`). Es decorativa, el nombre ya dice lo que es. */
    image: string;
    /** `true` si `image` es un `public_id` de Cloudinary. */
    cloudinary?: boolean;
    /** Destino del enlace. */
    href: string;
    className?: string;
}

/**
 * Tarjeta de categoría (Figma: CategoryCard): foto a todo el tamaño con un degradado oscuro en la
 * mitad inferior y el nombre abajo a la izquierda, en xl medium (2xl desde 1280 px). Toda la tarjeta
 * es un enlace. Al pasar el ratón o enfocarla aparece
 * una flecha a la derecha del nombre; con el foco, además, un borde doble por dentro.
 *
 * Se estira al ancho que le dé el contenedor. Su alto cambia con el ancho, como en Figma: cuadrada
 * por debajo de 640 px (una por vista), de 450 px de alto de 640 a 1279 px, y de 336 × 501 px
 * (proporción 336/501) desde 1280 px. El degradado llega al 80 % de opacidad para
 * que el nombre se lea también sobre fotos claras.
 *
 * @example
 * <CategoryCard name="Generosos" image="pago-jotron/home/coleccion-copas" cloudinary href="/productos" />
 */
export function CategoryCard({ name, image, cloudinary, href, className }: CategoryCardProps) {
    const Photo = cloudinary ? CloudinaryImage : Image;
    return (
        <Link
            href={href}
            className={cn(
                'group relative isolate flex aspect-square w-full items-end overflow-hidden rounded-sm p-8 focus-visible:outline-none sm:aspect-auto sm:h-112.5 xl:aspect-[336/501] xl:h-auto',
                className,
            )}
        >
            <Photo
                src={image}
                alt=""
                fill
                sizes="(min-width: 1280px) 336px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
            />
            <span
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-b from-transparent via-transparent via-45% to-[rgba(23,23,23,0.8)]"
            />
            <span className="relative flex items-center gap-2 text-xl font-medium text-foreground xl:text-2xl">
                {name}
                <ArrowRight
                    aria-hidden="true"
                    className="hidden size-6 group-hover:block group-focus-visible:block"
                />
            </span>
            {/* Foco por dentro y en dos tonos: se ve sobre fotos claras y oscuras y el carrusel no lo recorta. */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden rounded-sm border-2 border-[var(--neutral-950)] ring-2 ring-[var(--neutral-50)] ring-inset group-focus-visible:block"
            />
        </Link>
    );
}
