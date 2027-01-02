import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { InfoHero } from '@/components/info/info-hero';
import { Button } from '@/components/ui/button';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { INFO_IMAGES } from '@/lib/info/images';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'La bodega' };

/** Textos y datos del diseño (Figma: the-winery); la antigüedad, 225 años. */
const FIGURES = [
    { value: '225 años', label: 'DE HISTORIA' },
    { value: '45 hectáreas', label: 'VIÑEDO DE LA FINCA' },
    { value: '6 variedades', label: 'UVAS NOBLES' },
    { value: '27.000', label: 'BOTELLAS AL AÑO' },
];

/** Variedades de uva que se destacan en la página. */
const GRAPES = [
    { name: 'Pedro Ximénez', notes: 'Rico, concentrado y meloso' },
    { name: 'Moscatel', notes: 'Floral, aromático y elegante' },
];

/** Pasos de la elaboración del vino. */
const PROCESS = [
    {
        title: 'Cosecha',
        image: 'bodega-cosecha',
        alt: 'Vendimia a mano en la viña',
        text: 'Cada racimo se recoge a mano en el punto óptimo de maduración, asegurando que solo la fruta de mayor calidad entre en nuestra bodega.',
    },
    {
        title: 'Fermentación',
        image: 'bodega-fermentacion',
        alt: 'Depósitos de fermentación en la bodega',
        text: 'Tanques de acero inoxidable con control de temperatura preciso preservan la integridad aromática y el carácter fresco de la fruta.',
    },
    {
        title: 'Envejecimiento',
        image: 'bodega-envejecimiento',
        alt: 'Barricas de roble en la sala de crianza',
        text: 'Un lento recorrido de 18 meses en barricas de roble francés seleccionado aporta complejidad, profundidad y una textura sedosa refinada.',
    },
];

/** Miembros del equipo. */
const TEAM = [
    { name: 'Carlos Martínez', role: 'Enólogo jefe', image: 'equipo-carlos' },
    { name: 'Isabella Ruiz', role: 'Responsable de viñedos', image: 'equipo-isabella' },
    { name: 'Miguel Torres', role: 'Maestro de bodega', image: 'equipo-miguel' },
    { name: 'Ana García', role: 'Directora de hospitalidad', image: 'equipo-ana' },
];

/** Espaciado común de las secciones de la página. */
const SECTION = 'px-6 py-16 md:px-10 md:py-24 xl:py-40';

/** Antetítulo y título de una sección. */
function Heading({ eyebrow, title, center }: { eyebrow: string; title: string; center?: boolean }) {
    return (
        <div className={cn('flex flex-col gap-3', center && 'text-center')}>
            <p className="text-xs text-muted-foreground">{eyebrow}</p>
            <h2 className="font-display text-4xl md:text-5xl">{title}</h2>
        </div>
    );
}

/** Foto vertical junto a un bloque de texto. */
function SidePhoto({ image, alt }: { image: string; alt: string }) {
    return (
        <div className="relative h-80 overflow-hidden rounded-sm sm:h-120 lg:h-150">
            <CloudinaryImage
                src={`${INFO_IMAGES}/${image}`}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 600px, 100vw"
                className="object-cover"
            />
        </div>
    );
}

/** La bodega (RF11): historia, cifras, terroir, proceso, equipo y visita (Figma: the-winery). */
export default function WineryPage() {
    return (
        <main>
            <InfoHero
                title="Nuestra historia"
                subtitle="Un legado de pasión, tradición y el mejor terroir andaluz."
                image="bodega-hero"
            />

            <section className={SECTION}>
                <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    <div className="flex flex-col gap-10">
                        <Heading eyebrow="NUESTRA HERENCIA" title="Arraigados en la tradición" />
                        <div className="flex flex-col gap-6">
                            <p className="text-xl">
                                Pago de Jotrón tiene sus orígenes a finales del siglo XVIII, cuando
                                Juan Bautista Maury fundó una pequeña bodega en el Parque Natural
                                Montes de Málaga.
                            </p>
                            <p className="text-muted-foreground">
                                Con el tiempo, bajo José María Maury-Sanz, la bodega se transformó
                                al restaurar antiguos lagares para envejecer vinos en verdaderas
                                joyas, forjando un legado de calidad.
                            </p>
                            <p className="text-muted-foreground">
                                En la década de 1960, Antonio Maury-Sanz dio a la bodega una
                                identidad única mediante sistemas de añada y recuperó la producción
                                de pasas. Esta fusión de tradición e innovación ha consolidado a
                                Pago de Jotrón como un referente de excelencia en vinificación que
                                perdura hoy.
                            </p>
                        </div>
                    </div>
                    <SidePhoto image="bodega-herencia" alt="Interior de la bodega antigua" />
                </div>
            </section>

            <section aria-label="La bodega en cifras" className={cn(SECTION, 'relative isolate')}>
                <CloudinaryImage
                    src={`${INFO_IMAGES}/bodega-vinedo`}
                    alt=""
                    fill
                    sizes="100vw"
                    className="-z-10 object-cover"
                />
                <dl className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-8 rounded-sm bg-background p-6 text-center md:p-12 lg:grid-cols-4 lg:gap-0">
                    {FIGURES.map(({ value, label }) => (
                        <div key={label} className="flex flex-col-reverse gap-2">
                            <dt className="text-xs text-muted-foreground">{label}</dt>
                            <dd className="font-display text-2xl sm:text-3xl md:text-4xl">
                                {value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section className={cn(SECTION, 'bg-muted')}>
                <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    {/* En el DOM el texto va primero; desde `lg` la foto pasa a la izquierda. */}
                    <div className="flex flex-col gap-10 lg:order-2">
                        <Heading eyebrow="EL TERROIR" title="Creando vinos excepcionales" />
                        <div className="flex flex-col gap-6">
                            <p className="text-xl">
                                Ubicadas en la prestigiosa D.O.P. Málaga, nuestras viñas se
                                especializan en las variedades blancas Pedro Ximénez y Moscatel.
                            </p>
                            <p className="text-muted-foreground">
                                Estas uvas prosperan en nuestro microclima de alta montaña, donde el
                                sol intenso se encuentra con las brisas frescas de la montaña.
                                Nuestra selección cuidadosa y los métodos tradicionales de secado al
                                sol dan como resultado vinos que reflejan la rica y vibrante cultura
                                de Málaga y el alma de la Axarquía.
                            </p>
                        </div>
                        <ul className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                            {GRAPES.map(({ name, notes }) => (
                                <li key={name} className="flex flex-col gap-1">
                                    <span className="font-medium">{name}</span>
                                    <span className="text-sm text-muted-foreground">{notes}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <SidePhoto image="bodega-terroir" alt="Viñas en bancales en la ladera" />
                </div>
            </section>

            <section className={SECTION}>
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-16">
                    <Heading eyebrow="PROCESO" title="Desde la viña hasta la botella" center />
                    <ul className="grid gap-x-8 gap-y-16 md:grid-cols-3">
                        {PROCESS.map(({ title, image, alt, text }) => (
                            <li key={title} className="flex flex-col gap-6">
                                <div className="relative aspect-[405/340] overflow-hidden rounded-sm">
                                    <CloudinaryImage
                                        src={`${INFO_IMAGES}/${image}`}
                                        alt={alt}
                                        fill
                                        sizes="(min-width: 768px) 33vw, 100vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="flex flex-col gap-4">
                                    <h3 className="font-display text-3xl font-medium">{title}</h3>
                                    <p className="text-muted-foreground">{text}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className={cn(SECTION, 'bg-muted')}>
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-16">
                    <Heading eyebrow="NUESTRA GENTE" title="Las personas detrás del vino" center />
                    <ul className="grid grid-cols-2 gap-y-12 text-center lg:grid-cols-4">
                        {TEAM.map(({ name, role, image }) => (
                            <li key={name} className="flex flex-col items-center gap-5">
                                <CloudinaryImage
                                    src={`${INFO_IMAGES}/${image}`}
                                    alt=""
                                    width={176}
                                    height={176}
                                    className="size-32 rounded-full object-cover sm:size-44"
                                />
                                <div className="flex flex-col gap-1">
                                    <h3 className="text-lg sm:text-2xl">{name}</h3>
                                    <p className="text-sm text-muted-foreground">{role}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section
                className={cn(
                    SECTION,
                    'dark relative isolate flex flex-col items-center gap-12 text-center text-foreground',
                )}
            >
                <CloudinaryImage
                    src={`${INFO_IMAGES}/bodega-visita`}
                    alt=""
                    fill
                    sizes="100vw"
                    className="-z-10 object-cover"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[var(--black-alpha-600)]"
                />
                <div className="flex max-w-3xl flex-col items-center gap-8">
                    <h2 className="font-display text-4xl md:text-5xl">
                        Descubre Bodega Pago de Jotrón
                    </h2>
                    <p className="max-w-175 text-lg md:text-xl">
                        Te invitamos a recorrer nuestras viñas, explorar nuestra bodega histórica y
                        saborear el espíritu de los Montes de Málaga en cada copa. Visitas privadas
                        disponibles con cita previa.
                    </p>
                </div>
                <Button asChild size="lg">
                    <Link href="/contacto">
                        Reservar visita
                        <ArrowUpRight aria-hidden="true" />
                    </Link>
                </Button>
            </section>
        </main>
    );
}
