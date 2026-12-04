import Link from 'next/link';
import { SiteHeader } from '@/components/shop/site-header';
import { Button } from '@/components/ui/button';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { HOME_IMAGES } from '@/lib/home/collections';

/**
 * Cabecera de la portada (Figma: hero+1st-section): foto bajo una capa negra al 60 %, el menú
 * superpuesto y el `h1`. Alto de 448 px, 500 desde `sm`, 720 desde `md` y 840 desde `xl`.
 *
 * Hasta 1279 px el texto va centrado; desde `xl`, abajo a la izquierda y sin botones. Por debajo de
 * `sm` no hay subtítulo y los botones ocupan todo el ancho. "Comprar ahora" solo sale por debajo
 * de `md`.
 *
 * @example
 * <HomeHero />
 */
export function HomeHero() {
    return (
        <section className="dark relative isolate flex h-112 flex-col overflow-hidden text-foreground sm:h-125 md:h-180 xl:h-210">
            <CloudinaryImage
                src={`${HOME_IMAGES}/hero`}
                alt=""
                fill
                priority
                sizes="100vw"
                className="-z-10 object-cover"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[var(--black-alpha-600)]"
            />
            <SiteHeader overlay />
            {/* El menú va superpuesto (68 px, 80 desde `lg`): el relleno de arriba le deja sitio. */}
            <div className="flex flex-1 flex-col px-6 pt-17 md:px-10 lg:pt-20 xl:px-6">
                <div className="mx-auto flex w-full max-w-9xl flex-1 flex-col items-center gap-6 py-12 text-center sm:justify-center xl:items-start xl:justify-end xl:pb-24 xl:text-left">
                    <h1 className="font-display text-4xl sm:text-5xl xl:max-w-174 xl:text-8xl xl:leading-none xl:tracking-[-0.02em]">
                        Vinos nacidos en los Montes de Málaga
                    </h1>
                    <p className="hidden text-lg sm:block xl:max-w-174 xl:text-2xl">
                        Enclavada en el impresionante Parque Natural Montes de Málaga.
                    </p>
                    <div className="mt-auto flex w-full flex-col gap-5 sm:mt-0 sm:w-auto sm:flex-row sm:pt-8 xl:hidden">
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="lg:h-control-md lg:px-inset-lg lg:text-sm"
                        >
                            <Link href="/la-bodega">Descubre nuestra bodega</Link>
                        </Button>
                        <Button asChild size="lg" className="md:hidden">
                            <Link href="/productos">Comprar ahora</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
