'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tag } from '@/components/ui/tag';

/** Propiedades de `CategoryField`. */
export interface CategoryFieldProps {
    value: string[];
    onValueChange: (value: string[]) => void;
    /** Texto cuando no hay categorías. */
    placeholder?: string;
    /** Texto del botón de añadir. */
    addLabel?: string;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    disabled?: boolean;
    id?: string;
    className?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
}

/**
 * Fila de categorías como `Tag` con un botón para añadir más (Figma: CategoryField). Al pulsarlo
 * sale un campo: Enter o coma añaden, Retroceso con el campo vacío quita la última y Escape cierra.
 *
 * @example
 * <CategoryField value={tags} onValueChange={setTags} placeholder="Elige categorías" />
 */
const CategoryField = React.forwardRef<HTMLButtonElement, CategoryFieldProps>(
    (
        {
            value,
            onValueChange,
            placeholder,
            addLabel = 'Añadir categoría',
            size = 'md',
            disabled,
            className,
            ...rest
        },
        ref,
    ) => {
        const [draft, setDraft] = React.useState<string | null>(null);
        const buttonRef = React.useRef<HTMLButtonElement>(null);
        React.useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement, []);
        const small = size === 'xs' || size === 'sm';
        /** Añade la categoría escrita. */
        const add = () => {
            const v = draft?.trim();
            if (v && !value.includes(v)) onValueChange([...value, v]);
        };
        const editing = draft !== null;
        // Al cerrar el campo con el teclado, el foco vuelve al botón (que se monta de nuevo).
        const returnFocus = React.useRef(false);
        React.useEffect(() => {
            if (editing || !returnFocus.current) return;
            returnFocus.current = false;
            buttonRef.current?.focus();
        }, [editing]);

        return (
            <div className={cn('flex flex-wrap items-center gap-x-gap-xs gap-y-1', className)}>
                {value.length === 0 && placeholder && (
                    <Tag size={size === 'xs' ? 'sm' : 'md'} disabled>
                        {placeholder}
                    </Tag>
                )}
                {value.map((v) => (
                    <Tag
                        key={v}
                        size={size === 'xs' ? 'sm' : 'md'}
                        disabled={disabled}
                        className={cn(disabled && 'opacity-40')}
                        onRemove={() => onValueChange(value.filter((x) => x !== v))}
                    >
                        {v}
                    </Tag>
                ))}
                {editing ? (
                    <Input
                        size="xs"
                        className="w-40"
                        autoFocus
                        aria-label={addLabel}
                        value={draft}
                        disabled={disabled}
                        onChange={(e) => setDraft(e.target.value)}
                        onBlur={() => {
                            add();
                            setDraft(null);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ',') {
                                e.preventDefault();
                                add();
                                setDraft('');
                            } else if (e.key === 'Escape') {
                                e.stopPropagation();
                                returnFocus.current = true;
                                setDraft(null);
                            } else if (e.key === 'Backspace' && !draft && value.length) {
                                onValueChange(value.slice(0, -1));
                            }
                        }}
                    />
                ) : (
                    <Button
                        ref={buttonRef}
                        type="button"
                        size={small ? 'xxs' : 'xs'}
                        disabled={disabled}
                        onClick={() => setDraft('')}
                        {...rest}
                        // Sin esto, la etiqueta del `Field` sería el nombre del botón.
                        aria-label={addLabel}
                    >
                        <Plus aria-hidden="true" />
                        {addLabel}
                    </Button>
                )}
            </div>
        );
    },
);
CategoryField.displayName = 'CategoryField';

export { CategoryField };
