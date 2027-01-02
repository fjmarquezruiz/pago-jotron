import * as React from 'react';
import { Search, Wine } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Propiedades de `EmptyState`. */
export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** `page` (por defecto): a página completa. `compact`: el componente base de Jotron DS. */
    size?: 'page' | 'compact';
    /** Icono de Lucide. Por defecto, una copa de vino (`page`) o una lupa (`compact`). */
    icon?: React.ReactNode;
    title: React.ReactNode;
    /** Etiqueta del título. `p` por defecto; usa `h1` o `h2` si es el título de la página o de una sección. */
    titleAs?: 'p' | 'h1' | 'h2' | 'h3';
    description?: React.ReactNode;
    /** Acciones para salir del vacío, por ejemplo `<Button>Ver catálogo</Button>`. Varios botones van en fila. */
    action?: React.ReactNode;
    /** Dibuja el borde de 1 px del diseño (solo en `page`). Quítalo si el estado vacío ya está dentro de una tarjeta, tabla o panel. */
    bordered?: boolean;
}

/**
 * Estado vacío (Figma: EmptyState): explica por qué no hay datos y ofrece una salida.
 * Caja con borde, icono en un círculo de 80 px, título en la fuente de titulares (3xl), texto de
 * apoyo y una fila de acciones, todo centrado en un ancho máximo de 640 px.
 *
 * La caja ocupa todo el ancho de su contenedor y mide al menos 640 px de alto, con el contenido
 * centrado en vertical, como la instancia de Figma (1440 × 640). Dentro de un contenedor pequeño
 * (tarjeta, drawer, tabla) usa `size="compact"`: sin borde, hasta 480 px de ancho, icono en un círculo
 * de 64 px y textos en `base`.
 *
 * @example
 * <EmptyState
 *     title="Sin resultados con: “Pago de Martinez”"
 *     description="Prueba con otros términos o explora nuestras colecciones"
 *     action={<Button asChild variant="brand"><Link href="/productos">Explora nuestros vinos</Link></Button>}
 * />
 */
const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
    (
        {
            className,
            size = 'page',
            icon,
            title,
            titleAs: Title = 'p',
            description,
            action,
            bordered = true,
            ...props
        },
        ref,
    ) => {
        const compact = size === 'compact';
        return (
            <div
                ref={ref}
                className={cn(
                    compact
                        ? 'mx-auto flex w-full max-w-120 flex-col items-center justify-center px-inset-2xl py-inset-3xl text-center'
                        : 'flex min-h-160 w-full flex-col items-center justify-center gap-6 rounded-sm p-6 text-center',
                    bordered && !compact && 'border border-border',
                    className,
                )}
                {...props}
            >
                <div
                    className={cn(
                        'flex w-full max-w-160 flex-col items-center',
                        compact ? 'gap-gap-md' : 'gap-8',
                    )}
                >
                    <div
                        aria-hidden="true"
                        className={cn(
                            'flex items-center justify-center rounded-full bg-muted [&_svg]:size-icon-lg',
                            compact ? 'size-16 text-muted-foreground' : 'size-20 text-foreground',
                        )}
                    >
                        {icon ?? (compact ? <Search /> : <Wine />)}
                    </div>
                    <Title
                        className={cn(
                            'w-full font-medium',
                            compact ? 'text-base' : 'font-display text-3xl',
                        )}
                    >
                        {title}
                    </Title>
                    {description && (
                        <p
                            className={cn(
                                'w-full',
                                compact ? 'text-base' : 'text-sm text-muted-foreground',
                            )}
                        >
                            {description}
                        </p>
                    )}
                    {action && (
                        <div className="flex w-full flex-wrap items-center justify-center gap-4">
                            {action}
                        </div>
                    )}
                </div>
            </div>
        );
    },
);
EmptyState.displayName = 'EmptyState';

export { EmptyState };
