'use client';

import * as React from 'react';
import { Label as LabelPrimitive } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `label`. */
const labelVariants = cva(
    'inline-flex items-baseline gap-gap-xs font-medium select-none peer-disabled:cursor-not-allowed peer-disabled:text-muted-foreground',
    {
        variants: {
            /** `field`: etiqueta sobre un campo. `control`: texto junto a una casilla, radio o switch. */
            tone: { field: 'text-muted-foreground', control: 'text-foreground' },
            size: {
                xs: 'text-xs',
                sm: 'text-sm',
                md: 'text-sm',
                lg: 'text-base',
            },
        },
        defaultVariants: { tone: 'field', size: 'md' },
    },
);

/** Propiedades de `Label`. */
export interface LabelProps
    extends
        React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
        VariantProps<typeof labelVariants> {
    /** Indicador junto a la etiqueta: "Obligatorio" u "Opcional". */
    indicator?: 'none' | 'required' | 'optional';
}

/**
 * Etiqueta de campo (Figma: FormLabel). El indicador es visual; el campo
 * sigue necesitando `required` o `aria-required` para los lectores de pantalla.
 *
 * Junto a una casilla, un radio o un switch, usa `tone="control"`.
 *
 * @example
 * <Label htmlFor="email" indicator="required">Correo electrónico</Label>
 */
const Label = React.forwardRef<React.ElementRef<typeof LabelPrimitive.Root>, LabelProps>(
    ({ className, tone, size, indicator = 'none', children, ...props }, ref) => (
        <LabelPrimitive.Root
            ref={ref}
            className={cn(labelVariants({ tone, size }), className)}
            {...props}
        >
            {children}
            {indicator !== 'none' && (
                <span
                    className={cn(
                        'font-normal text-muted-foreground',
                        size === 'xs' ? 'text-2xs' : 'text-xs',
                    )}
                >
                    {indicator === 'required' ? 'Obligatorio' : 'Opcional'}
                </span>
            )}
        </LabelPrimitive.Root>
    ),
);
Label.displayName = 'Label';

export { Label, labelVariants };
