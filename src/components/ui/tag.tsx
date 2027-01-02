'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Variantes de estilo de `tag`. */
const tagVariants = cva(
    'inline-flex items-center gap-1 rounded-full border font-medium transition-colors aria-disabled:pointer-events-none aria-disabled:border-input aria-disabled:bg-muted aria-disabled:text-muted-foreground',
    {
        variants: {
            tone: {
                neutral: 'border-input bg-muted text-muted-foreground',
                brand: 'border-brand bg-brand-subtle text-brand-subtle-foreground',
                success: 'border-success bg-success-subtle text-success',
                warning: 'border-warning bg-warning-subtle text-warning',
                destructive: 'border-destructive bg-destructive-subtle text-destructive',
            },
            size: {
                sm: 'h-control-2xs px-inset-xs text-xs [&_svg]:size-3',
                md: 'h-control-xxs px-inset-sm text-xs [&_svg]:size-3.5',
            },
            selected: {
                true: 'ring-2 ring-current aria-disabled:ring-input ring-inset',
                false: '',
            },
            interactive: { true: 'cursor-pointer', false: '' },
        },
        compoundVariants: [
            { tone: 'neutral', interactive: true, class: 'hover:bg-accent active:bg-accent' },
        ],
        defaultVariants: { tone: 'neutral', size: 'md', selected: false, interactive: false },
    },
);

/** Propiedades de `Tag`. */
export interface TagProps
    extends
        Omit<React.HTMLAttributes<HTMLSpanElement>, 'onClick'>,
        Omit<VariantProps<typeof tagVariants>, 'interactive'> {
    /** Al pulsar la etiqueta (por ejemplo, para alternar un filtro). */
    onClick?: () => void;
    /** Si se pasa, muestra el botón de quitar. */
    onRemove?: () => void;
    disabled?: boolean;
    /** Icono o avatar antes del texto (Figma: showLeading). */
    leading?: React.ReactNode;
}

/**
 * Etiqueta interactiva y opcionalmente cerrable (Figma: Tag). Pensada para filtros activos.
 *
 * @example
 * <Tag tone="brand" onRemove={() => quitarFiltro('tinto')}>Tinto</Tag>
 */
const Tag = React.forwardRef<HTMLSpanElement, TagProps>(
    (
        {
            className,
            tone,
            size,
            selected,
            onClick,
            onRemove,
            disabled,
            leading,
            children,
            ...props
        },
        ref,
    ) => {
        const label = typeof children === 'string' ? children : 'etiqueta';
        return (
            <span
                ref={ref}
                aria-disabled={disabled || undefined}
                className={cn(
                    tagVariants({ tone, size, selected, interactive: !!onClick }),
                    className,
                )}
                {...props}
            >
                {leading && (
                    <span
                        aria-hidden="true"
                        className={cn('flex shrink-0', size !== 'sm' && '[&_svg]:size-icon-xs')}
                    >
                        {leading}
                    </span>
                )}
                {onClick ? (
                    <button
                        type="button"
                        onClick={onClick}
                        aria-pressed={selected ?? undefined}
                        disabled={disabled}
                        className="max-w-tag-label-max cursor-pointer truncate rounded-full"
                    >
                        {children}
                    </button>
                ) : (
                    <span className="max-w-tag-label-max truncate">{children}</span>
                )}
                {onRemove && (
                    <button
                        type="button"
                        onClick={onRemove}
                        disabled={disabled}
                        aria-label={`Quitar ${label}`}
                        className="-mr-1 inline-flex cursor-pointer items-center justify-center rounded-full p-0.5 hover:bg-foreground/10 max-md:relative max-md:after:absolute max-md:after:-inset-3.5 max-md:after:content-['']"
                    >
                        <X aria-hidden="true" />
                    </button>
                )}
            </span>
        );
    },
);
Tag.displayName = 'Tag';

export { Tag };
