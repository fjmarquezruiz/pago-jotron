import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `skeleton`. */
const skeletonVariants = cva('animate-pulse bg-muted', {
    variants: {
        variant: {
            text: 'h-3.5 w-full rounded-sm',
            circle: 'size-avatar-lg rounded-full',
            rectangle: 'rounded-md',
        },
    },
    defaultVariants: { variant: 'rectangle' },
});

/** Propiedades de `Skeleton`. */
export interface SkeletonProps
    extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof skeletonVariants> {}

/**
 * Bloque de carga (Figma: Skeleton). `variant="text"` da una línea de texto,
 * `circle` un avatar de 48 px y `rectangle` (por defecto) se dimensiona con clases.
 * La animación se desactiva con `prefers-reduced-motion`.
 *
 * @example
 * <Skeleton className="h-48 w-full rounded-xl" />
 * <Skeleton variant="text" className="w-2/3" />
 */
function Skeleton({ className, variant, ...props }: SkeletonProps) {
    return (
        <div
            aria-hidden="true"
            data-slot="skeleton"
            className={cn(skeletonVariants({ variant }), className)}
            {...props}
        />
    );
}

/** Propiedades de `SkeletonText`. */
export interface SkeletonTextProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Círculo de avatar a la izquierda (Figma: hasAvatar). */
    avatar?: boolean;
}

/**
 * Texto de tres líneas en carga, con avatar opcional (Figma: Skeleton `type=text`).
 *
 * @example
 * <SkeletonText avatar={false} />
 */
function SkeletonText({ avatar = true, className, ...props }: SkeletonTextProps) {
    return (
        <div
            aria-hidden="true"
            className={cn('flex w-full gap-gap-sm p-inset-md', className)}
            {...props}
        >
            {avatar && <Skeleton variant="circle" className="size-avatar-md shrink-0" />}
            <div className="flex min-w-0 flex-1 flex-col gap-gap-xs">
                <Skeleton variant="text" />
                <Skeleton variant="text" className="max-w-40" />
                <Skeleton variant="text" className="h-2.5 max-w-30" />
            </div>
        </div>
    );
}

export { Skeleton, SkeletonText, skeletonVariants };
