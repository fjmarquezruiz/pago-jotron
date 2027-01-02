import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { HelpNav } from '@/components/info/help-nav';
import { SiteHeader } from '@/components/shop/site-header';
import { authOptions } from '@/lib/auth-options';
import { HELP_SECTIONS, type HelpSection } from '@/lib/info/help';

export const metadata: Metadata = { title: 'Ayuda' };

/** Agrupa los apartados para el índice, en el orden en que salen. */
function groupSections(sections: HelpSection[]) {
    return Array.from(new Set(sections.map(({ group }) => group))).map((title) => ({
        title,
        sections: sections
            .filter(({ group }) => group === title)
            .map(({ id, title }) => ({ id, title })),
    }));
}

/**
 * Ayuda en la aplicación (3.8.3): un apartado por tarea, con sus capturas y sus avisos. No está en
 * Figma; usa la maqueta de las preguntas frecuentes con un índice lateral, sin acordeón para que los
 * enlaces a un apartado lo enseñen.
 */
export default async function HelpPage() {
    // La ayuda del panel solo la ven quienes pueden entrar en él.
    const role = (await getServerSession(authOptions))?.user?.role;
    const isStaff = role === 'Editor' || role === 'Administrador';
    const sections = HELP_SECTIONS.filter(
        ({ group }) => isStaff || group !== 'Panel de administración',
    );

    return (
        <>
            <SiteHeader />
            <main data-smooth-scroll className="px-6 py-16 md:px-10 md:py-24 xl:px-6">
                <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
                    <div className="flex flex-col gap-2">
                        <h1 className="font-display text-4xl">Ayuda</h1>
                        <p className="max-w-150 text-muted-foreground">
                            Cómo usar la tienda paso a paso y qué hacer si algo falla. Para dudas
                            sobre envíos y devoluciones, mira las{' '}
                            <Link href="/preguntas-frecuentes" className="underline">
                                preguntas frecuentes
                            </Link>
                            .
                        </p>
                    </div>

                    <div className="flex flex-col gap-16 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-12">
                        <div className="flex flex-col gap-16 lg:col-start-2 lg:row-start-1">
                            {sections.map(({ id, title, link, steps, images, errors }) => (
                                <section
                                    key={id}
                                    id={id}
                                    tabIndex={-1}
                                    aria-labelledby={`${id}-titulo`}
                                    className="flex scroll-mt-4 flex-col gap-4"
                                >
                                    <h2 id={`${id}-titulo`} className="font-display text-3xl">
                                        {title}
                                    </h2>
                                    <ol className="flex list-decimal flex-col gap-2 pl-5">
                                        {steps.map((step) => (
                                            <li key={step}>{step}</li>
                                        ))}
                                    </ol>
                                    {images?.map(({ name, alt, width, height }) => (
                                        <figure key={name}>
                                            <a
                                                href={`/images/ayuda/${name}.webp`}
                                                target="_blank"
                                                className="block overflow-hidden rounded-sm border"
                                            >
                                                <Image
                                                    src={`/images/ayuda/${name}.webp`}
                                                    alt={alt}
                                                    width={width}
                                                    height={height}
                                                    sizes="(min-width: 1024px) 800px, 100vw"
                                                    className={
                                                        height > width
                                                            ? 'h-auto w-full max-w-72'
                                                            : 'h-auto w-full'
                                                    }
                                                />
                                                <span className="sr-only">
                                                    {' '}
                                                    (ampliar en otra pestaña)
                                                </span>
                                            </a>
                                        </figure>
                                    ))}
                                    {errors && (
                                        <div className="flex flex-col gap-3 rounded-sm border bg-card p-5">
                                            <h3 className="font-semibold">Si algo falla</h3>
                                            <dl className="flex flex-col gap-3 text-sm">
                                                {errors.map(({ message, help }) => (
                                                    <div key={message}>
                                                        <dt className="font-medium">«{message}»</dt>
                                                        <dd className="text-muted-foreground">
                                                            {help}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        </div>
                                    )}
                                    {link && (
                                        <Link
                                            href={link.href}
                                            className="flex min-h-control-lg w-fit items-center text-sm font-medium underline underline-offset-4 lg:min-h-control-md"
                                        >
                                            {link.label}
                                        </Link>
                                    )}
                                </section>
                            ))}
                        </div>
                        <HelpNav groups={groupSections(sections)} />
                    </div>
                </div>
            </main>
        </>
    );
}
