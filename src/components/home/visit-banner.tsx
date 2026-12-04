import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { HOME_IMAGES } from '@/lib/home/collections';

/**
 * Banner "Visita la bodega" (Figma: banner). Los eventos son de MVP2, así que el botón lleva a
 * contacto.
 *
 * @example
 * <VisitBanner />
 */
export function VisitBanner() {
    return (
        <section
            aria-labelledby="visita-titulo"
            className="dark relative isolate overflow-hidden rounded-lg p-8 text-foreground sm:px-16 sm:py-12"
        >
            <CloudinaryImage
                src={`${HOME_IMAGES}/banner-visita`}
                alt=""
                fill
                sizes="(min-width: 1440px) 1440px, 100vw"
                className="-z-10 object-cover"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[var(--black-alpha-600)]"
            />
            <div className="flex flex-col items-start gap-8 lg:max-w-3/5">
                <div className="flex flex-col gap-4">
                    <h2
                        id="visita-titulo"
                        className="font-display text-3xl font-semibold sm:text-4xl"
                    >
                        Visita la bodega Pago de Jotrón
                    </h2>
                    <p>
                        Una bodega familiar en el Parque Natural Montes de Málaga. Descubre cómo
                        elaboramos nuestros vinos y pasas de forma tradicional.
                    </p>
                </div>
                <Button asChild size="lg" className="w-full sm:w-auto">
                    <Link href="/contacto">Reserva tu visita</Link>
                </Button>
            </div>
        </section>
    );
}
