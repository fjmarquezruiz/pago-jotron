import { SiteHeader } from '@/components/shop/site-header';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { INFO_IMAGES } from '@/lib/info/images';

/**
 * Cabecera de contacto y la bodega (Figma: hero+1st-section): foto bajo una capa negra al 60 %, el
 * menú superpuesto y el `h1` abajo a la izquierda. 640 px en escritorio.
 *
 * @param props.title - Título de la página.
 * @param props.subtitle - Frase bajo el título.
 * @param props.image - Nombre de la foto en `INFO_IMAGES`.
 *
 * @example
 * <InfoHero title="Contáctanos" subtitle="Estamos listos para atenderte." image="contacto-hero" />
 */
export function InfoHero({
    title,
    subtitle,
    image,
}: {
    title: string;
    subtitle: string;
    image: string;
}) {
    return (
        <section className="dark relative isolate flex h-112 flex-col overflow-hidden text-foreground sm:h-125 lg:h-160">
            <CloudinaryImage
                src={`${INFO_IMAGES}/${image}`}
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
            <div className="flex flex-1 flex-col justify-end px-6 md:px-10 xl:px-6">
                <div className="mx-auto w-full max-w-9xl py-12">
                    <div className="flex flex-col gap-6 lg:max-w-1/2 lg:pr-6">
                        <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl lg:leading-none lg:tracking-[-0.02em]">
                            {title}
                        </h1>
                        <p className="text-lg lg:text-2xl">{subtitle}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
