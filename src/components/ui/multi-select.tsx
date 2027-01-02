'use client';

import * as React from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';
import { controlBase } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/** Opción del selector múltiple. */
export interface MultiSelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}

/** Propiedades de `MultiSelect`. */
export interface MultiSelectProps {
    options: MultiSelectOption[];
    value: string[];
    onValueChange: (value: string[]) => void;
    placeholder?: string;
    /** Máximo de pills visibles; el resto se resume en "+N" (Figma: overflowCount). */
    maxVisible?: number;
    /** Muestra un botón para vaciar la selección (Figma: clearable). */
    clearable?: boolean;
    /** Icono a la izquierda (Figma: iconLeft). */
    startIcon?: React.ReactNode;
    /** Cargando opciones: spinner en lugar de la flecha y control desactivado. */
    loading?: boolean;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    disabled?: boolean;
    id?: string;
    className?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
}

/** Altura y texto según el tamaño. */
const heights = {
    xs: 'min-h-control-xs px-inset-sm text-xs',
    sm: 'min-h-control-sm px-inset-sm text-sm',
    md: 'min-h-control-md px-inset-lg text-sm',
    lg: 'min-h-control-lg px-inset-xl text-base',
};

/** Hueco a la derecha del texto: margen del campo + flecha + separación. */
const endSpace = {
    xs: 'pr-[calc(var(--inset-sm)+1rem+var(--gap-xs))]',
    sm: 'pr-[calc(var(--inset-sm)+1rem+var(--gap-xs))]',
    md: 'pr-[calc(var(--inset-lg)+1.25rem+var(--gap-xs))]',
    lg: 'pr-[calc(var(--inset-xl)+1.25rem+var(--gap-xs))]',
};

/** El mismo hueco más el botón de vaciar, de 24 px. */
const endSpaceClearable = {
    xs: 'pr-[calc(var(--inset-sm)+2.5rem+2*var(--gap-xs))]',
    sm: 'pr-[calc(var(--inset-sm)+2.5rem+2*var(--gap-xs))]',
    md: 'pr-[calc(var(--inset-lg)+2.75rem+2*var(--gap-xs))]',
    lg: 'pr-[calc(var(--inset-xl)+2.75rem+2*var(--gap-xs))]',
};

/** Posición del botón de limpiar según el tamaño. */
const clearPosition = {
    xs: 'right-[calc(var(--inset-sm)+1rem+var(--gap-xs))]',
    sm: 'right-[calc(var(--inset-sm)+1rem+var(--gap-xs))]',
    md: 'right-[calc(var(--inset-lg)+1.25rem+var(--gap-xs))]',
    lg: 'right-[calc(var(--inset-xl)+1.25rem+var(--gap-xs))]',
};

/** Posición del icono final según el tamaño. */
const endPosition = {
    xs: 'right-inset-sm',
    sm: 'right-inset-sm',
    md: 'right-inset-lg',
    lg: 'right-inset-xl',
};

/**
 * Selector de varias opciones que las muestra como pills (Figma: MultiSelect).
 * Misma anatomía que `Select`; el panel es un `listbox` con selección múltiple.
 *
 * @example
 * <MultiSelect options={uvas} value={sel} onValueChange={setSel} placeholder="Elige uvas" />
 */
const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
    (
        {
            options,
            value,
            onValueChange,
            placeholder = 'Selecciona',
            maxVisible,
            clearable = false,
            startIcon,
            loading = false,
            size = 'md',
            disabled,
            className,
            ...aria
        },
        ref,
    ) => {
        /** Marca o desmarca una opción. */
        const toggle = (v: string) =>
            onValueChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
        const selected = options.filter((o) => value.includes(o.value));
        const [open, setOpen] = React.useState(false);
        const listId = React.useId();
        const small = size === 'xs' || size === 'sm';
        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild disabled={disabled || loading}>
                    <button
                        ref={ref}
                        type="button"
                        role="combobox"
                        aria-haspopup="listbox"
                        aria-expanded={open}
                        aria-controls={listId}
                        className={cn(
                            controlBase,
                            heights[size],
                            'group/select relative flex cursor-pointer flex-wrap items-center gap-gap-xs py-1 text-left data-[state=open]:border-ring',
                            clearable ? endSpaceClearable[size] : endSpace[size],
                            loading && 'disabled:bg-card disabled:text-foreground',
                            className,
                        )}
                        {...aria}
                    >
                        {startIcon && (
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'flex shrink-0 group-disabled/select:text-muted-foreground',
                                    small ? '[&_svg]:size-icon-xs' : '[&_svg]:size-icon-sm',
                                )}
                            >
                                {startIcon}
                            </span>
                        )}
                        {selected.length === 0 && (
                            <span className="text-muted-foreground">{placeholder}</span>
                        )}
                        {(maxVisible ? selected.slice(0, maxVisible) : selected).map((o) => (
                            <span
                                key={o.value}
                                className="inline-flex h-control-2xs items-center gap-1 rounded-full border border-input bg-muted px-inset-xs text-xs font-medium text-muted-foreground"
                            >
                                {o.label}
                                <span
                                    role="button"
                                    tabIndex={-1}
                                    aria-label={`Quitar ${o.label}`}
                                    onPointerDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        toggle(o.value);
                                    }}
                                    className="rounded-full p-0.5 hover:bg-foreground/10"
                                >
                                    <X className="size-3" aria-hidden="true" />
                                </span>
                            </span>
                        ))}
                        {maxVisible && selected.length > maxVisible && (
                            <span
                                className={cn(
                                    'font-medium',
                                    size === 'lg' ? 'text-base' : 'text-xs',
                                )}
                            >
                                +{selected.length - maxVisible}
                            </span>
                        )}
                        {clearable && selected.length > 0 && !disabled && !loading && (
                            <span
                                role="button"
                                tabIndex={-1}
                                aria-label="Vaciar selección"
                                onPointerDown={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onValueChange([]);
                                }}
                                className={cn(
                                    'absolute top-1/2 inline-flex size-control-xxs -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent',
                                    clearPosition[size],
                                )}
                            >
                                <X className="size-icon-3xs" aria-hidden="true" />
                            </span>
                        )}
                        {loading ? (
                            <span
                                className={cn(
                                    'absolute top-1/2 inline-flex -translate-y-1/2',
                                    endPosition[size],
                                )}
                            >
                                <Spinner
                                    size={small ? 'icon-xs' : 'icon-sm'}
                                    variant="neutral"
                                    label="Cargando opciones"
                                />
                            </span>
                        ) : (
                            <ChevronDown
                                aria-hidden="true"
                                className={cn(
                                    'absolute top-1/2 -translate-y-1/2 transition-transform group-disabled/select:text-muted-foreground group-data-[state=open]/select:rotate-180',
                                    small ? 'size-icon-xs' : 'size-icon-sm',
                                    endPosition[size],
                                )}
                            />
                        )}
                    </button>
                </PopoverTrigger>
                <PopoverContent
                    align="start"
                    hasArrow={false}
                    sideOffset={4}
                    className="w-(--radix-popover-trigger-width) max-w-none p-0 py-inset-xs"
                >
                    <ul
                        id={listId}
                        role="listbox"
                        aria-multiselectable="true"
                        className="max-h-64 overflow-y-auto"
                    >
                        {options.map((o) => {
                            const isSel = value.includes(o.value);
                            return (
                                <li
                                    key={o.value}
                                    role="option"
                                    aria-selected={isSel}
                                    aria-disabled={o.disabled}
                                >
                                    <button
                                        type="button"
                                        disabled={o.disabled}
                                        onClick={() => toggle(o.value)}
                                        className={cn(
                                            'flex min-h-control-md w-full cursor-pointer items-center justify-between gap-gap-xs px-inset-sm py-inset-xs text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:text-muted-foreground',
                                            isSel &&
                                                'bg-brand-subtle text-brand-subtle-foreground hover:bg-brand-subtle',
                                        )}
                                    >
                                        {o.label}
                                        {isSel && (
                                            <Check
                                                className="size-4 text-brand"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </PopoverContent>
            </Popover>
        );
    },
);
MultiSelect.displayName = 'MultiSelect';

export { MultiSelect };
