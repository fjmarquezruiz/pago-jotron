'use client';

import * as React from 'react';
import { Slider as SliderPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';
import { HelperText } from '@/components/ui/helper-text';

/**
 * Control deslizante (Figma: Slider). Con dos valores sirve como rango,
 * por ejemplo el filtro de precio del catálogo. Cada pulgar necesita su `aria-label`.
 *
 * @example
 * <Slider value={[10, 40]} onValueChange={setRange} min={0} max={100} thumbLabels={['Precio mínimo', 'Precio máximo']} />
 */
const Slider = React.forwardRef<
    React.ElementRef<typeof SliderPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
        thumbLabels?: string[];
        /** Grosor de la pista y tamaño del pulgar: xs, sm, md (por defecto) o lg. */
        size?: 'xs' | 'sm' | 'md' | 'lg';
        /** Estado de error: borde del pulgar en rojo. */
        invalid?: boolean;
    }
>(({ className, thumbLabels = [], value, defaultValue, size = 'md', invalid, ...props }, ref) => {
    const track = { xs: 'h-0.5', sm: 'h-0.5', md: 'h-1', lg: 'h-1.5' }[size];
    const thumb = { xs: 'size-2.5', sm: 'size-3.5', md: 'size-4.5', lg: 'size-5.5' }[size];
    const count = (value ?? defaultValue ?? [0]).length;
    return (
        <SliderPrimitive.Root
            ref={ref}
            value={value}
            defaultValue={defaultValue}
            className={cn(
                'relative flex h-6 w-full touch-none items-center select-none',
                className,
            )}
            {...props}
        >
            <SliderPrimitive.Track
                className={cn('relative w-full grow overflow-hidden rounded-full bg-muted', track)}
            >
                <SliderPrimitive.Range className="absolute h-full rounded-full bg-brand data-disabled:bg-muted-foreground" />
            </SliderPrimitive.Track>
            {Array.from({ length: count }, (_, i) => (
                <SliderPrimitive.Thumb
                    key={i}
                    aria-label={thumbLabels[i]}
                    aria-invalid={invalid || undefined}
                    className={cn(
                        'block cursor-grab rounded-full border-[1.5px] bg-card shadow-xs transition-colors active:cursor-grabbing active:bg-brand-subtle data-disabled:cursor-not-allowed data-disabled:border data-disabled:bg-muted data-disabled:shadow-none',
                        invalid ? 'border-destructive' : 'border-input',
                        thumb,
                    )}
                />
            ))}
        </SliderPrimitive.Root>
    );
});
Slider.displayName = 'Slider';

/** Propiedades de `SliderField`. */
export interface SliderFieldProps extends React.ComponentPropsWithoutRef<typeof Slider> {
    label: React.ReactNode;
    /** Valor ya formateado, a la derecha de la etiqueta (`40 €`). */
    valueText?: React.ReactNode;
    /** Ayuda bajo la pista; con `invalid`, sale como error. */
    helper?: React.ReactNode;
}

/**
 * Slider con su etiqueta, el valor y una ayuda (Figma: Slider con `showLabel`, `showValue` y
 * `showHelper`).
 *
 * @example
 * <SliderField label="Precio máximo" valueText={`${price} €`} value={[price]} onValueChange={([v]) => setPrice(v)} />
 */
function SliderField({
    label,
    valueText,
    helper,
    size = 'md',
    invalid,
    disabled,
    thumbLabels,
    className,
    ...props
}: SliderFieldProps) {
    const gap = { xs: 'gap-1.5', sm: 'gap-1.5', md: 'gap-gap-xs', lg: 'gap-2.5' }[size];
    const text = { xs: 'text-xs', sm: 'text-sm', md: 'text-sm', lg: 'text-base' }[size];
    return (
        <div className={cn('flex w-full flex-col', gap, className)}>
            <div className={cn('flex items-center justify-between gap-gap-sm font-medium', text)}>
                <span className="text-muted-foreground">{label}</span>
                {valueText && (
                    <span className={cn(disabled && 'text-muted-foreground')}>{valueText}</span>
                )}
            </div>
            <Slider
                size={size}
                invalid={invalid}
                disabled={disabled}
                thumbLabels={thumbLabels ?? (typeof label === 'string' ? [label] : undefined)}
                {...props}
            />
            {helper && (
                <HelperText
                    size={size === 'xs' ? 'xs' : 'sm'}
                    type={invalid ? 'error' : 'default'}
                    role={invalid ? 'alert' : undefined}
                >
                    {helper}
                </HelperText>
            )}
        </div>
    );
}

export { Slider, SliderField };
