import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Flecha de `Popover` y `Tooltip` (Figma: Arrow): el pico de un cuadrado girado 45°, con borde en
 * sus dos caras exteriores. Va dentro del `Arrow` de Radix con `asChild`, que la coloca y la gira.
 * El relleno y el borde salen de las clases (`fill-*` y `stroke-*`).
 */
const OverlayArrow = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>(
    ({ className, ...props }, ref) => (
        <svg
            ref={ref}
            {...props}
            viewBox="0 0 14 7"
            preserveAspectRatio="none"
            className={cn('overflow-visible', className)}
        >
            <path d="M0 0 7 7 14 0" vectorEffect="non-scaling-stroke" />
        </svg>
    ),
);
OverlayArrow.displayName = 'OverlayArrow';

export { OverlayArrow };
