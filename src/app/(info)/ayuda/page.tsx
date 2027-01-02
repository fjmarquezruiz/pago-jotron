import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/shop/site-header';
import { HELP_SECTIONS } from '@/lib/info/help';

export const metadata: Metadata = { title: 'Ayuda' };

/**
 * Ayuda en la aplicación (3.8.3): un apartado por tarea, con sus avisos. No está en Figma; sigue la
 * maqueta de las preguntas frecuentes, sin acordeón para que los enlaces a un apartado lo enseñen.
 */
export default function HelpPage() {
    return (
        <>
            <SiteHeader />
            <main className="px-6 py-16 md:px-10 md:py-24 xl:px-6 xl:py-40">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-16">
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

                    <nav aria-label="Apartados de la ayuda">
                        <ul className="flex flex-wrap gap-x-6">
                            {HELP_SECTIONS.map(({ id, title }) => (
                                <li key={id}>
                                    <a
                                        href={`#${id}`}
                                        className="flex min-h-control-lg items-center text-sm underline underline-offset-4 lg:min-h-control-md"
                                    >
                                        {title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {HELP_SECTIONS.map(({ id, title, link, steps, errors }) => (
                        <section key={id} id={id} className="flex scroll-mt-8 flex-col gap-4">
                            <h2 className="font-display text-3xl">{title}</h2>
                            <ol className="flex list-decimal flex-col gap-2 pl-5">
                                {steps.map((step) => (
                                    <li key={step}>{step}</li>
                                ))}
                            </ol>
                            {errors && (
                                <div className="flex flex-col gap-3 rounded-sm border bg-card p-5">
                                    <h3 className="font-semibold">Si algo falla</h3>
                                    <dl className="flex flex-col gap-3 text-sm">
                                        {errors.map(({ message, help }) => (
                                            <div key={message}>
                                                <dt className="font-medium">«{message}»</dt>
                                                <dd className="text-muted-foreground">{help}</dd>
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
            </main>
        </>
    );
}
