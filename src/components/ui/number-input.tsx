'use client';

import * as React from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { inputVariants } from '@/components/ui/input';

export interface NumberInputProps extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'size' | 'value' | 'onChange' | 'type'
> {
    value: number;
    onValueChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    size?: 'xs' | 'sm' | 'md' | 'lg';
}

/**
 * Campo numérico con botones de restar y sumar (Figma: NumberInput).
 * Pensado para la cantidad del carrito: el valor siempre queda entre `min` y `max`.
 * Ocupa el ancho del contenedor; para fijarlo, usa `className`.
 *
 * @example
 * <NumberInput aria-label="Cantidad" value={qty} onValueChange={setQty} min={1} max={stock} />
 */
const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
    (
        {
            value,
            onValueChange,
            min = 0,
            max = Infinity,
            step = 1,
            size = 'md',
            className,
            disabled,
            ...props
        },
        ref,
    ) => {
        const clamp = (n: number) => Math.min(max, Math.max(min, n));
        const btn =
            'flex size-control-xxs shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent max-md:h-full max-md:w-control-lg [&_svg]:size-icon-3xs';
        return (
            <div
                className={cn(
                    inputVariants({ size }),
                    'flex w-full items-center gap-gap-xs overflow-hidden has-focus-visible:border-ring has-focus-visible:ring-1 has-focus-visible:ring-ring has-aria-invalid:border-destructive',
                    disabled && 'bg-muted',
                    className,
                )}
            >
                <button
                    type="button"
                    className={btn}
                    onClick={() => onValueChange(clamp(value - step))}
                    disabled={disabled || value <= min}
                    aria-label="Restar"
                >
                    <Minus aria-hidden="true" />
                </button>
                <input
                    ref={ref}
                    type="number"
                    inputMode="numeric"
                    role="spinbutton"
                    aria-valuemin={min}
                    aria-valuemax={Number.isFinite(max) ? max : undefined}
                    aria-valuenow={value}
                    value={value}
                    min={min}
                    max={Number.isFinite(max) ? max : undefined}
                    step={step}
                    disabled={disabled}
                    onChange={(e) => {
                        const n = Number(e.target.value);
                        if (!Number.isNaN(n)) onValueChange(clamp(n));
                    }}
                    className="min-w-0 flex-1 [appearance:textfield] bg-transparent text-center tabular-nums outline-none disabled:text-muted-foreground max-md:h-full [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    {...props}
                />
                <button
                    type="button"
                    className={btn}
                    onClick={() => onValueChange(clamp(value + step))}
                    disabled={disabled || value >= max}
                    aria-label="Sumar"
                >
                    <Plus aria-hidden="true" />
                </button>
            </div>
        );
    },
);
NumberInput.displayName = 'NumberInput';

export { NumberInput };
