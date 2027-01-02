'use client';

import * as React from 'react';
import { Minus, Plus } from 'lucide-react';
import { snapToStep } from '@/lib/number-step';
import { cn } from '@/lib/utils';
import { inputVariants } from '@/components/ui/input';

/** Propiedades de `NumberInput`. */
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
 * Pensado para la cantidad del carrito: `onValueChange` solo recibe valores válidos (entre `min` y
 * `max`, en un `step`). Mientras se escribe, el campo puede quedar vacío o a medias; al salir o al
 * pulsar Intro se ajusta al valor válido más cercano y, si está vacío, vuelve al que tenía.
 *
 * Ocupa el ancho del contenedor; para fijarlo, usa `className`.
 *
 * Los botones son cuadrados de la altura del campo, borde incluido (44 px en táctil). En Figma miden 24 px y van
 * separados por el relleno del campo, lo que dejaba los signos lejos del borde y poco sitio al número.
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
            onBlur,
            onKeyDown,
            ...props
        },
        ref,
    ) => {
        /** Lo que se está escribiendo; `null` cuando el campo muestra `value`. */
        const [draft, setDraft] = React.useState<string | null>(null);
        const range = { min, max, step };

        /** Avisa solo si el valor cambia. */
        const change = (next: number) => {
            if (next !== value) onValueChange(next);
        };

        /** Guarda lo que se teclea mientras se escribe. */
        const type = (text: string) => {
            const n = text === '' ? NaN : Number(text);
            if (n > max) {
                setDraft(null);
                change(snapToStep(n, range));
                return;
            }
            setDraft(text);
            // Un número a medias («1» de camino a «15» con mínimo 10) espera a salir del campo.
            if (snapToStep(n, range) === n) change(n);
        };

        /** Aplica lo escrito dentro de los límites. */
        const commit = () => {
            if (draft === null) return;
            setDraft(null);
            if (draft !== '') change(snapToStep(Number(draft), range));
        };

        /** Botón de sumar o restar. */
        const stepButton = (label: string, direction: 1 | -1, icon: React.ReactNode) => {
            const atLimit = direction === 1 ? value >= max : value <= min;
            const name = props['aria-label'];
            return (
                <button
                    type="button"
                    className="flex aspect-square h-[calc(100%+2px)] shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors first:rounded-l-sm last:rounded-r-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:hover:bg-transparent aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent [&_svg]:size-icon-3xs"
                    onClick={() => {
                        if (!atLimit) change(snapToStep(value + direction * step, range));
                    }}
                    disabled={disabled}
                    // En el límite no se usa `disabled`: el botón perdería el foco del teclado.
                    aria-disabled={(!disabled && atLimit) || undefined}
                    aria-label={name ? `${label}: ${name}` : label}
                >
                    {icon}
                </button>
            );
        };

        return (
            <div
                className={cn(
                    inputVariants({ size }),
                    'flex w-full items-center px-0 has-aria-invalid:border-destructive has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-ring',
                    disabled && 'bg-muted',
                    className,
                )}
            >
                {stepButton('Restar', -1, <Minus aria-hidden="true" />)}
                <input
                    ref={ref}
                    type="number"
                    inputMode={Number.isInteger(step) ? 'numeric' : 'decimal'}
                    value={draft ?? value}
                    min={min}
                    max={Number.isFinite(max) ? max : undefined}
                    step={step}
                    disabled={disabled}
                    onChange={(e) => type(e.target.value)}
                    onBlur={(e) => {
                        commit();
                        onBlur?.(e);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') commit();
                        onKeyDown?.(e);
                    }}
                    className="h-[calc(100%+2px)] min-w-0 flex-1 [appearance:textfield] bg-transparent text-center tabular-nums outline-none disabled:text-muted-foreground [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    {...props}
                />
                {stepButton('Sumar', 1, <Plus aria-hidden="true" />)}
            </div>
        );
    },
);
NumberInput.displayName = 'NumberInput';

export { NumberInput };
