'use client';

import * as React from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';
import { OverlayArrow } from '@/components/ui/overlay-arrow';

/**
 * Contenido flotante anclado a un elemento (Figma: Popover). Esc lo cierra.
 *
 * @example
 * <Popover>
 *     <PopoverTrigger asChild><Button variant="outline">Ver maridaje</Button></PopoverTrigger>
 *     <PopoverContent>Carnes rojas y quesos curados.</PopoverContent>
 * </Popover>
 */
const Popover = PopoverPrimitive.Root;
/** Reexportación del primitivo de Radix. */
const PopoverTrigger = PopoverPrimitive.Trigger;
/** Reexportación del primitivo de Radix. */
const PopoverAnchor = PopoverPrimitive.Anchor;

/** Panel del popover (200 a 360 px de ancho). */
const PopoverContent = React.forwardRef<
    React.ElementRef<typeof PopoverPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
        /** Pico hacia el disparador (Figma: Arrow). Por defecto, sí; apágalo en los paneles que cuelgan de un campo. */
        hasArrow?: boolean;
    }
>(({ className, align = 'center', sideOffset = 8, hasArrow = true, children, ...props }, ref) => (
    <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
            ref={ref}
            align={align}
            sideOffset={sideOffset}
            className={cn(
                'z-50 w-70 max-w-90 min-w-50 rounded-xl border bg-popover px-inset-md py-inset-sm text-sm text-popover-foreground shadow-lg outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
                className,
            )}
            {...props}
        >
            {children}
            {hasArrow && (
                <PopoverPrimitive.Arrow asChild width={14} height={7}>
                    <OverlayArrow className="fill-popover stroke-border" />
                </PopoverPrimitive.Arrow>
            )}
        </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
));
PopoverContent.displayName = 'PopoverContent';

/**
 * Cabecera del popover con título y descripción (Figma: Popover con title y description).
 * Separa la cabecera del cuerpo con una línea.
 *
 * @example
 * <PopoverHeader title="Maridaje" description="Sugerencias del enólogo" />
 */
function PopoverHeader({
    title,
    description,
    className,
}: {
    title: React.ReactNode;
    description?: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                '-mx-inset-md -mt-inset-sm mb-inset-sm flex flex-col gap-gap-2xs border-b px-inset-md py-inset-sm',
                className,
            )}
        >
            <p className="font-medium">{title}</p>
            {description && <p className="text-muted-foreground">{description}</p>}
        </div>
    );
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor, PopoverHeader };
