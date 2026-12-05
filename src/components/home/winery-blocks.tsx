import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { HOME_IMAGES } from '@/lib/home/collections';
import { cn } from '@/lib/utils';

// Textos del diseño; los dos primeros estaban en inglés y van traducidos.
const BLOCKS = [
    {
        title: 'Desde el Parque Natural Montes de Málaga',
        text: 'Nuestra bodega, situada en el Parque Natural Montes de Málaga, se beneficia de un entorno único que realza nuestros vinos. La diversidad de suelos y climas crea un microclima ideal para cultivar moscatel y otras variedades, y refleja la esencia de esta tierra.',
        image: 'parque-natural',
        alt: 'Montañas cubiertas de pinos en los Montes de Málaga',
        textClass: 'xl:col-span-2',
        imageClass: 'xl:col-span-2 xl:aspect-[636/358]',
    },
    {
        title: 'Bodega con más de 100 años de tradición',
        text: 'Con más de 100 años de tradición, nuestra bodega celebra un legado de calidad y sostenibilidad. Cada botella cuenta una historia de pasión y dedicación, con vinos que reflejan un siglo de compromiso con la excelencia.',
        image: 'bodega-fachada',
        alt: 'Fachada encalada de una bodega con dos tinajas de barro',
        // A 1024 px la foto va a la izquierda del texto; en los demás anchos, detrás.
        textClass: 'lg:order-4 xl:order-3',
        imageClass: 'lg:order-3 xl:order-4 xl:aspect-auto',
    },
    {
        title: 'Enólogos en el siglo XXI',
        text: 'Somos enólogos del siglo XXI: unimos las técnicas tradicionales con las nuevas. Cuidamos cada paso del proceso para que cada vino honre nuestra herencia.',
        image: 'bodega-barricas',
        alt: 'Barricas de madera apiladas en la penumbra',
        textClass: 'lg:order-5',
        imageClass: 'lg:order-6 xl:aspect-auto',
    },
];

/**
 * Bloques sobre la bodega (Figma: section). Apilados (texto y foto) hasta 1023 px, en dos columnas
 * alternas desde `lg` y en cuatro desde `xl`. Por debajo de `sm` el texto va sin fondo.
 *
 * @example
 * <WineryBlocks />
 */
export function WineryBlocks() {
    return (
        <section
            aria-label="La bodega"
            className="flex flex-col gap-16 sm:gap-8 lg:grid lg:grid-cols-2 lg:gap-4 xl:grid-cols-4"
        >
            {BLOCKS.map(({ title, text, image, alt, textClass, imageClass }) => (
                <article key={title} className="flex flex-col gap-6 lg:contents">
                    <div
                        className={cn(
                            'flex flex-col gap-2 rounded-sm sm:gap-4 sm:bg-muted sm:p-12',
                            textClass,
                        )}
                    >
                        <h2 className="text-xl sm:text-2xl">{title}</h2>
                        <p className="text-sm text-muted-foreground sm:text-base">{text}</p>
                    </div>
                    <div
                        className={cn(
                            'relative aspect-[300/169] overflow-hidden rounded-sm lg:aspect-auto lg:min-h-60',
                            imageClass,
                        )}
                    >
                        <CloudinaryImage
                            src={`${HOME_IMAGES}/${image}`}
                            alt={alt}
                            fill
                            sizes="(min-width: 1024px) 50vw, 100vw"
                            className="object-cover"
                        />
                    </div>
                </article>
            ))}
        </section>
    );
}
