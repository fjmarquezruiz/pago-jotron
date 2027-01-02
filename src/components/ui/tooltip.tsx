'use client';

import * as React from 'react';
import { Tooltip as TooltipPrimitive } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { OverlayArrow } from '@/components/ui/overlay-arrow';

/**
 * Texto breve al pasar el ratón o enfocar (Figma: Tooltip). No pongas en él
 * información imprescindible: en móvil no hay hover.
 *
 * @example
 * <Tooltip>
 *     <TooltipTrigger asChild><IconButton aria-label="Favorito"><Heart /></IconButton></TooltipTrigger>
 *     <TooltipContent>Añadir a favoritos</TooltipContent>
 * </Tooltip>
 */
function Tooltip({
    delayDuration = 200,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root> & { delayDuration?: number }) {
    return (
        <TooltipPrimitive.Provider delayDuration={delayDuration}>
            <TooltipPrimitive.Root {...props} />
        </TooltipPrimitive.Provider>
    );
}

/** Reexportación del primitivo de Radix. */
const TooltipTrigger = TooltipPrimitive.Trigger;

/** Variantes de estilo de `tooltip`. */
const tooltipVariants = cva(
    'z-50 max-w-70 border shadow-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0',
    {
        variants: {
            type: {
                default: 'border-primary bg-primary text-primary-foreground',
                info: 'border-info bg-info-subtle text-info',
                success: 'border-success bg-success-subtle text-success',
                warning: 'border-warning bg-warning-subtle text-warning',
                error: 'border-destructive bg-destructive-subtle text-destructive',
            },
            size: {
                sm: 'rounded-xs px-inset-xs py-inset-xs text-xs',
                md: 'rounded-sm px-inset-sm py-inset-xs text-sm',
                lg: 'rounded-md px-inset-md py-inset-xs text-base',
            },
        },
        defaultVariants: { type: 'default', size: 'md' },
    },
);

/** Color de la flecha según la variante. */
const arrowColors = {
    default: 'fill-primary stroke-primary',
    info: 'fill-info-subtle stroke-info',
    success: 'fill-success-subtle stroke-success',
    warning: 'fill-warning-subtle stroke-warning',
    error: 'fill-destructive-subtle stroke-destructive',
};

/** Ancho y alto del pico: la mitad de un cuadrado girado de 6, 8 y 10 px. */
const arrowSizes = { sm: [8, 4], md: [11, 5.5], lg: [14, 7] } as const;

/** Propiedades de `TooltipContent`. */
export interface TooltipContentProps
    extends
        React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>,
        VariantProps<typeof tooltipVariants> {
    /** Muestra la flecha (por defecto, sí). */
    hasArrow?: boolean;
}

/**
 * Burbuja del tooltip (Figma: Tooltip). `type` cambia el color (error, info...) y
 * `size` el tamaño del texto: sm 12, md 14, lg 16 px.
 */
const TooltipContent = React.forwardRef<
    React.ElementRef<typeof TooltipPrimitive.Content>,
    TooltipContentProps
>(({ className, sideOffset = 6, type, size, hasArrow = true, children, ...props }, ref) => (
    <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
            ref={ref}
            sideOffset={sideOffset}
            className={cn(tooltipVariants({ type, size }), className)}
            {...props}
        >
            {children}
            {hasArrow && (
                <TooltipPrimitive.Arrow
                    asChild
                    width={arrowSizes[size ?? 'md'][0]}
                    height={arrowSizes[size ?? 'md'][1]}
                >
                    <OverlayArrow className={arrowColors[type ?? 'default']} />
                </TooltipPrimitive.Arrow>
            )}
        </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
));
TooltipContent.displayName = 'TooltipContent';

export { Tooltip, TooltipTrigger, TooltipContent };
