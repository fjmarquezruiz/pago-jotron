import * as React from 'react';
import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `textLink`. */
const textLinkVariants = cva(
    'inline-flex items-center rounded-xs font-medium underline underline-offset-4 transition-colors hover:decoration-2 aria-disabled:pointer-events-none aria-disabled:text-muted-foreground [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default: 'text-foreground',
                brand: 'text-link',
                danger: 'text-destructive',
            },
            size: {
                xxs: "gap-gap-2xs text-xs [&_svg:not([class*='size-'])]:size-icon-3xs",
                xs: "gap-gap-2xs text-xs [&_svg:not([class*='size-'])]:size-icon-2xs",
                sm: "gap-gap-xs text-sm [&_svg:not([class*='size-'])]:size-icon-xs",
                md: "gap-gap-xs text-sm [&_svg:not([class*='size-'])]:size-icon-xs",
                lg: "gap-gap-xs text-base [&_svg:not([class*='size-'])]:size-icon-sm",
                xl: "gap-gap-xs text-lg [&_svg:not([class*='size-'])]:size-icon-sm",
            },
            showVisited: {
                true: 'visited:text-link-visited',
                false: '',
            },
        },
        defaultVariants: { variant: 'default', size: 'md', showVisited: false },
    },
);

/** Propiedades de `TextLink`. */
export interface TextLinkProps
    extends React.AnchorHTMLAttributes<HTMLAnchorElement>, VariantProps<typeof textLinkVariants> {
    /** Aplica los estilos a su hijo, por ejemplo un `Link` de `next/link`. */
    asChild?: boolean;
}

/**
 * Enlace de texto (Figma: Link). Variantes default, brand (terracota) y danger.
 * Para navegar dentro de la app, envuelve un `Link` de Next con `asChild`.
 *
 * @example
 * <TextLink asChild variant="brand"><Link href="/productos">Ver catálogo</Link></TextLink>
 */
const TextLink = React.forwardRef<HTMLAnchorElement, TextLinkProps>(
    ({ className, variant, size, showVisited, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot.Root : 'a';
        return (
            <Comp
                ref={ref}
                className={cn(textLinkVariants({ variant, size, showVisited }), className)}
                {...props}
            />
        );
    },
);
TextLink.displayName = 'TextLink';

export { TextLink, textLinkVariants };
