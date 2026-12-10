import { cn } from '@/lib/utils';

/**
 * Pantalla de error (Figma: error-404, error-403, admin-error-404 y admin-error-500): la cabecera de
 * la tienda arriba y, centrados, el código en la fuente de titulares (140 px), una línea de 200 px,
 * el título de 24 px, el texto de 16 px y los botones.
 *
 * Con `footer` es la versión de la tienda: el código va al 10 % de opacidad y el bloque, centrado en
 * 900 px de alto desde `lg`, sobre el pie. Sin él es la del panel: código al 20 % y sin pie.
 *
 * El código es pura decoración: se pinta con `::before` (`content: attr(data-code)`) para que no sea
 * texto del DOM, y el título `h1` ya dice de qué error se trata.
 *
 * Es solo presentación (sin sesión ni hooks), así que la pueden usar páginas de servidor y
 * `error.tsx` (cliente), cada una con su cabecera.
 *
 * @param props.header - Cabecera de la tienda (`SiteHeader` o `SiteHeaderView`).
 * @param props.footer - Pie de la tienda, si lo lleva.
 * @param props.code - `403`, `404`, `500`…
 * @param props.title - Título de la pantalla.
 * @param props.description - Explicación.
 * @param props.actions - Botones de salida.
 */
export function ErrorScreen({
    header,
    footer,
    code,
    title,
    description,
    actions,
}: {
    header: React.ReactNode;
    footer?: React.ReactNode;
    code: string;
    title: string;
    description: string;
    actions: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            {header}
            <main
                className={cn(
                    'flex flex-col items-center gap-12',
                    footer
                        ? 'justify-center px-6 py-24 lg:min-h-225 lg:py-40'
                        : 'flex-1 px-10 pt-40 pb-20',
                )}
            >
                <p
                    aria-hidden="true"
                    data-code={code}
                    className={cn(
                        'font-display text-[140px] leading-[normal] font-bold tracking-[-0.04em] whitespace-nowrap text-foreground [text-box:trim-both_cap_alphabetic] before:content-[attr(data-code)]',
                        footer ? 'opacity-10' : 'opacity-20',
                    )}
                ></p>
                <div aria-hidden="true" className="h-px w-50 bg-muted-foreground" />
                <div className="flex w-full max-w-160 flex-col items-center gap-8 text-center">
                    <h1 className="w-full text-2xl font-normal">{title}</h1>
                    <p className="w-full text-base text-muted-foreground">{description}</p>
                </div>
                <div className="flex w-full items-center justify-center gap-3">{actions}</div>
            </main>
            {footer}
        </div>
    );
}
