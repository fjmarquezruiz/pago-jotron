'use client';

import * as React from 'react';
import { Switch as SwitchPrimitive } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `switch`. */
const switchVariants = cva(
    "peer inline-flex shrink-0 cursor-pointer items-center rounded-full max-md:relative max-md:after:absolute max-md:after:-inset-4 max-md:after:content-[''] transition-colors disabled:cursor-not-allowed",
    {
        variants: {
            size: {
                xs: 'h-switch-track-h-xs w-switch-track-w-xs [&>span]:size-switch-thumb-xs [&>span]:data-[state=checked]:translate-x-2.5',
                sm: 'h-switch-track-h-sm w-switch-track-w-sm [&>span]:size-switch-thumb-sm [&>span]:data-[state=checked]:translate-x-3',
                md: 'h-switch-track-h-md w-switch-track-w-md [&>span]:size-switch-thumb-md [&>span]:data-[state=checked]:translate-x-4',
                lg: 'h-switch-track-h-lg w-switch-track-w-lg [&>span]:size-switch-thumb-lg [&>span]:data-[state=checked]:translate-x-5',
            },
            variant: {
                filled: 'bg-muted-foreground p-0.5 group-data-[invalid=true]/fieldset:inset-ring-1 group-data-[invalid=true]/fieldset:inset-ring-destructive disabled:bg-muted aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive data-[state=checked]:bg-brand disabled:data-[state=checked]:bg-muted',
                outline:
                    'border border-input bg-card p-px group-data-[invalid=true]/fieldset:border-destructive disabled:opacity-50 aria-invalid:border-destructive',
            },
        },
        defaultVariants: { size: 'md', variant: 'filled' },
    },
);

/** Propiedades de `Switch`. */
export interface SwitchProps
    extends
        React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>,
        VariantProps<typeof switchVariants> {}

/**
 * Interruptor de efecto inmediato (Figma: Switch). Lleva `role="switch"`.
 *
 * @example
 * <Switch id="newsletter" checked={on} onCheckedChange={setOn} />
 */
const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, SwitchProps>(
    ({ className, size, variant, ...props }, ref) => (
        <SwitchPrimitive.Root
            ref={ref}
            className={cn(switchVariants({ size, variant }), className)}
            {...props}
        >
            <SwitchPrimitive.Thumb
                className={cn(
                    'pointer-events-none block rounded-full transition-transform data-[state=unchecked]:translate-x-0',
                    variant === 'outline'
                        ? 'bg-muted-foreground data-[state=checked]:bg-primary in-disabled:data-[state=checked]:bg-muted-foreground'
                        : 'bg-card data-[state=checked]:bg-muted in-disabled:data-[state=checked]:bg-card',
                )}
            />
        </SwitchPrimitive.Root>
    ),
);
Switch.displayName = 'Switch';

export { Switch };
