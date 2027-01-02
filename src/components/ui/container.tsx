import * as React from 'react';
import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `container`. */
const containerVariants = cva('mx-auto flex w-full flex-col gap-gap-md px-inset-lg', {
    variants: {
        maxWidth: {
            // El ancho es el del contenido: los márgenes laterales se suman aparte.
            sm: 'max-w-[calc(40rem+2*var(--inset-lg))]',
            md: 'max-w-[calc(48rem+2*var(--inset-lg))]',
            lg: 'max-w-[calc(64rem+2*var(--inset-lg))]',
            xl: 'max-w-[calc(80rem+2*var(--inset-lg))]',
            full: 'max-w-none',
        },
    },
    defaultVariants: { maxWidth: 'xl' },
});

/** Propiedades de `Container`. */
export interface ContainerProps
    extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof containerVariants> {
    /** Renderiza el hijo (por ejemplo `<main>`) en lugar de un `div`. */
    asChild?: boolean;
}

/**
 * Contenedor centrado con ancho máximo (Figma: Container). Anchos: sm 640, md 768,
 * lg 1024, xl 1280 px y full. Para la tienda basta con la clase `container-main`.
 *
 * @example
 * <Container maxWidth="md" asChild><main>...</main></Container>
 */
const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
    ({ className, maxWidth, asChild, ...props }, ref) => {
        const Comp = asChild ? Slot.Root : 'div';
        return (
            <Comp ref={ref} className={cn(containerVariants({ maxWidth }), className)} {...props} />
        );
    },
);
Container.displayName = 'Container';

export { Container, containerVariants };
