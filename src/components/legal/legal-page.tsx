import Link from 'next/link';
import { TextLink } from '@/components/ui/link';
import { LEGAL_DOCUMENTS } from '@/lib/legal/documents';
import type { LegalDocument } from '@/lib/legal/types';
import { cn } from '@/lib/utils';

/** Formato de la fecha de actualización de los textos legales. */
const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });

/**
 * Plantilla de las páginas legales (Figma: legal-page): título, pestañas que enlazan a las cuatro
 * páginas, fecha de actualización, índice y apartados. Fecha e índice no están en Figma.
 *
 * @param props.document - Texto de la página.
 *
 * @example
 * <LegalPage document={PRIVACY_POLICY} />
 */
export function LegalPage({ document }: { document: LegalDocument }) {
    return (
        <main className="mx-auto w-full max-w-5xl px-4 py-16 md:px-8 lg:py-40 xl:px-0">
            <div className="flex flex-col gap-12">
                <h1 className="pb-6 font-display text-4xl">Información legal</h1>

                <nav
                    aria-label="Información legal"
                    className="flex overflow-x-auto border-b border-input"
                >
                    {LEGAL_DOCUMENTS.map(({ path, title }) => (
                        <Link
                            key={path}
                            href={path}
                            aria-current={path === document.path ? 'page' : undefined}
                            className={cn(
                                'inline-flex h-control-lg shrink-0 items-center border-b-2 border-transparent px-inset-lg text-base whitespace-nowrap hover:bg-accent',
                                path === document.path && 'border-foreground font-medium',
                            )}
                        >
                            {title}
                        </Link>
                    ))}
                </nav>

                <div className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground">
                        Última actualización:{' '}
                        <time dateTime={document.updatedAt}>
                            {dateFormat.format(new Date(document.updatedAt))}
                        </time>
                    </p>
                    <nav aria-label="Índice">
                        <ol className="flex list-decimal flex-col gap-2 ps-5 text-sm">
                            {document.sections.map(({ id, title }) => (
                                <li key={id}>
                                    <TextLink href={`#${id}`} className="max-md:min-h-control-lg">
                                        {title}
                                    </TextLink>
                                </li>
                            ))}
                        </ol>
                    </nav>
                </div>

                {document.sections.map(({ id, title, blocks }) => (
                    <section key={id} id={id} className="flex scroll-mt-8 flex-col gap-4">
                        <h2 className="font-display text-3xl">{title}</h2>
                        {blocks.map((block, index) =>
                            typeof block === 'string' ? (
                                <p key={index} className="text-base">
                                    {block}
                                </p>
                            ) : (
                                <ul key={index} className="flex list-disc flex-col gap-2 ps-5">
                                    {block.list.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            ),
                        )}
                    </section>
                ))}
            </div>
        </main>
    );
}
