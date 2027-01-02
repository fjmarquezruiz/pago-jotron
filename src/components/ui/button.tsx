import * as React from 'react';
import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';

/** Variantes de estilo del botón. */
const buttonVariants = cva(
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-gap-xs rounded-sm font-medium whitespace-nowrap transition-colors select-none disabled:pointer-events-none not-aria-busy:disabled:bg-muted not-aria-busy:disabled:text-muted-foreground aria-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-xs",
    {
        variants: {
            variant: {
                default:
                    'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80',
                brand: 'bg-brand text-brand-foreground hover:bg-brand-hover active:bg-brand-active',
                outline:
                    'border border-input bg-transparent text-foreground hover:bg-accent not-aria-busy:disabled:bg-transparent',
                ghost: 'bg-transparent text-foreground hover:bg-accent not-aria-busy:disabled:bg-transparent',
                destructive:
                    'bg-destructive-subtle text-destructive hover:bg-destructive/15 active:bg-destructive/25',
                link: 'px-0! text-foreground underline-offset-4 hover:underline not-aria-busy:disabled:bg-transparent',
            },
            size: {
                xxs: "h-control-xxs px-inset-xs text-xs max-md:h-control-lg [&_svg:not([class*='size-'])]:size-icon-3xs",
                xs: "h-control-xs px-inset-sm text-xs [&_svg:not([class*='size-'])]:size-icon-2xs",
                sm: 'h-control-sm px-inset-md text-sm',
                md: 'h-control-md px-inset-lg text-sm',
                lg: "h-control-lg px-inset-xl text-base [&_svg:not([class*='size-'])]:size-icon-sm",
                'icon-xxs':
                    "size-control-xxs max-md:size-control-lg [&_svg:not([class*='size-'])]:size-icon-3xs",
                'icon-xs': "size-control-xs [&_svg:not([class*='size-'])]:size-icon-2xs",
                'icon-sm': 'size-control-sm',
                icon: 'size-control-md',
                'icon-lg': "size-control-lg [&_svg:not([class*='size-'])]:size-icon-sm",
            },
        },
        defaultVariants: { variant: 'default', size: 'md' },
    },
);

/** Spinner de cada tamaño: mide lo que el icono del botón. */
const spinnerSizes = {
    xxs: 'icon-3xs',
    xs: 'icon-2xs',
    sm: 'icon-xs',
    md: 'icon-xs',
    lg: 'icon-sm',
    'icon-xxs': 'icon-3xs',
    'icon-xs': 'icon-2xs',
    'icon-sm': 'icon-xs',
    icon: 'icon-xs',
    'icon-lg': 'icon-sm',
} as const;

/** Propiedades de `Button`. */
export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    /** Renderiza el hijo (por ejemplo, un `Link` de Next) con los estilos del botón. */
    asChild?: boolean;
    /** Cambia el contenido por un spinner sin variar el ancho, desactiva el botón y marca `aria-busy`. */
    loading?: boolean;
}

/**
 * Botón de acción (Figma: Button / IconButton).
 *
 * - `variant`: default (primario), brand (terracota), outline, ghost, destructive y link.
 * - `size`: xxs (24 px), xs (32), sm (36), md (40, por defecto) y lg (44); `icon-*` para botones solo icono.
 *   Por debajo de md (768 px) todos miden 44 px (táctil, A12): xxs por aquí y xs, sm y md por los tokens.
 * - Los botones solo icono necesitan `aria-label`.
 *
 * @example
 * <Button variant="brand" loading={isSubmitting}>Finalizar compra</Button>
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant,
            size,
            asChild = false,
            loading = false,
            disabled,
            children,
            ...props
        },
        ref,
    ) => {
        const Comp = asChild ? Slot.Root : 'button';
        return (
            <Comp
                ref={ref}
                data-slot="button"
                className={cn(buttonVariants({ variant, size }), className)}
                disabled={disabled || loading}
                aria-busy={loading || undefined}
                {...props}
            >
                {loading && !asChild ? (
                    <>
                        <span className="inline-flex items-center gap-gap-xs opacity-0">
                            {children}
                        </span>
                        <Spinner
                            size={spinnerSizes[size ?? 'md']}
                            variant="current"
                            label="Procesando"
                            className="absolute inset-0 items-center justify-center"
                        />
                    </>
                ) : (
                    children
                )}
            </Comp>
        );
    },
);
Button.displayName = 'Button';

/** Propiedades de `IconButton`. */
export interface IconButtonProps extends Omit<ButtonProps, 'size'> {
    /** Texto accesible obligatorio: el botón no tiene etiqueta visible. */
    'aria-label': string;
    size?: 'xxs' | 'xs' | 'sm' | 'md' | 'lg';
    /** Botón de alternar activo (Figma: selected): `aria-pressed` y, en `outline` y `ghost`, fondo `accent`. */
    selected?: boolean;
}

/** Clase del icono según el tamaño. */
const iconSizes = {
    xxs: 'icon-xxs',
    xs: 'icon-xs',
    sm: 'icon-sm',
    md: 'icon',
    lg: 'icon-lg',
} as const;

/**
 * Botón solo icono (Figma: IconButton). Obliga a pasar `aria-label`.
 *
 * @example
 * <IconButton aria-label="Cerrar" variant="ghost" size="xs"><X /></IconButton>
 */
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ size = 'md', selected, variant, className, ...props }, ref) => (
        <Button
            ref={ref}
            size={iconSizes[size]}
            variant={variant}
            aria-pressed={selected}
            className={cn(
                selected && (variant === 'outline' || variant === 'ghost') && 'bg-accent',
                variant === 'link' && 'w-control-xxs',
                className,
            )}
            {...props}
        />
    ),
);
IconButton.displayName = 'IconButton';

export { Button, IconButton, buttonVariants };
