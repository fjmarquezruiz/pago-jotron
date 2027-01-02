'use client';

import * as React from 'react';
import { Progress as ProgressPrimitive } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `progress`. */
const progressVariants = cva('relative w-full overflow-hidden rounded-full bg-muted', {
    variants: {
        size: { sm: 'h-progress-sm', md: 'h-progress-md', lg: 'h-progress-lg' },
        variant: {
            default: '[&>div]:bg-foreground',
            success: '[&>div]:bg-success',
            warning: '[&>div]:bg-warning',
            error: '[&>div]:bg-destructive',
        },
    },
    defaultVariants: { size: 'md', variant: 'default' },
});

/** Propiedades de `Progress`. */
export interface ProgressProps
    extends
        React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>,
        VariantProps<typeof progressVariants> {}

/**
 * Barra de progreso (Figma: ProgressBar). Sin `value` se muestra indeterminada.
 * Necesita `aria-label` o una etiqueta visible asociada.
 *
 * @example
 * <Progress value={65} aria-label="Subiendo imágenes" />
 */
const Progress = React.forwardRef<React.ElementRef<typeof ProgressPrimitive.Root>, ProgressProps>(
    ({ className, value, size, variant, ...props }, ref) => {
        const indeterminate = value === null || value === undefined;
        return (
            <ProgressPrimitive.Root
                ref={ref}
                value={value}
                className={cn(progressVariants({ size, variant }), className)}
                {...props}
            >
                <ProgressPrimitive.Indicator
                    className={cn(
                        'h-full rounded-full transition-transform',
                        indeterminate
                            ? 'w-[30%] animate-progress-indeterminate motion-reduce:animate-none'
                            : 'w-full',
                    )}
                    style={
                        indeterminate ? undefined : { transform: `translateX(-${100 - value}%)` }
                    }
                />
            </ProgressPrimitive.Root>
        );
    },
);
Progress.displayName = 'Progress';

/** Propiedades de `ProgressField`. */
export interface ProgressFieldProps extends ProgressProps {
    /** Texto visible sobre la barra; también le da su nombre accesible. */
    label: React.ReactNode;
}

/**
 * Barra de progreso con su etiqueta y el porcentaje encima (Figma: ProgressBar con `hasLabel`).
 * Indeterminada, no muestra el porcentaje.
 *
 * @example
 * <ProgressField label="Subiendo imágenes" value={65} />
 */
function ProgressField({ label, value, size, className, ...props }: ProgressFieldProps) {
    const labelId = React.useId();
    const small = size === 'sm';
    return (
        <div className={cn('flex w-full flex-col gap-gap-xs', className)}>
            <div className="flex items-center justify-between gap-gap-sm font-medium">
                <span
                    id={labelId}
                    className={cn('text-muted-foreground', small ? 'text-xs' : 'text-sm')}
                >
                    {label}
                </span>
                {value !== null && value !== undefined && (
                    <span className={small ? 'text-sm' : 'text-base'}>{Math.round(value)} %</span>
                )}
            </div>
            <Progress value={value} size={size} aria-labelledby={labelId} {...props} />
        </div>
    );
}

export { Progress, ProgressField };
