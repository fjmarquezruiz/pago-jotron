import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `spinner`. */
const spinnerVariants = cva('inline-block shrink-0 animate-spin rounded-full border-solid', {
    variants: {
        variant: {
            brand: 'border-muted border-t-brand',
            neutral: 'border-muted border-t-foreground',
            inverse: 'border-border border-t-primary-foreground',
            current: 'border-current/25 border-t-current',
        },
        size: {
            // Los `icon-*` van dentro de botones y campos y miden lo que el icono al que sustituyen.
            'icon-3xs': 'size-icon-3xs border',
            'icon-2xs': 'size-icon-2xs border',
            'icon-xs': 'size-icon-xs border-[1.5px]',
            'icon-sm': 'size-icon-sm border-[1.5px]',
            sm: 'size-icon-md border-[1.5px]',
            md: 'size-icon-lg border-2',
            lg: 'size-spinner-lg border-3',
        },
    },
    defaultVariants: { variant: 'brand', size: 'md' },
});

/** Propiedades de `Spinner`. */
export interface SpinnerProps
    extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof spinnerVariants> {
    /** Texto para lectores de pantalla. Por defecto, "Cargando". */
    label?: string;
}

/**
 * Indicador de carga circular (Figma: Spinner).
 * `sm` mide 24 px, `md` 32 y `lg` 48. Para esperas cortas de duración desconocida. Lleva `role="status"` y un texto oculto.
 *
 * @example
 * <Spinner size="lg" />
 */
const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
    ({ className, variant, size, label = 'Cargando', ...props }, ref) => (
        <span ref={ref} role="status" className={cn('inline-flex', className)} {...props}>
            <span aria-hidden="true" className={spinnerVariants({ variant, size })} />
            <span className="sr-only">{label}</span>
        </span>
    ),
);
Spinner.displayName = 'Spinner';

export { Spinner, spinnerVariants };
