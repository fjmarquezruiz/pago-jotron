'use client';

import * as React from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Propiedades de `Step`. */
export interface StepProps extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    'title'
> {
    /** Título del paso. Con `onTitleChange` es el texto del campo editable. */
    title: React.ReactNode;
    /**
     * Si se pasa, el título es un campo de texto (con `title` como valor, que entonces debe ser
     * una cadena) en lugar de una etiqueta fija; mismo tamaño, color y peso que la etiqueta.
     */
    onTitleChange?: (value: string) => void;
    /** Texto de ayuda del título editable. */
    titlePlaceholder?: string;
    /** Máximo de caracteres del título editable. */
    titleMaxLength?: number;
    /** Estado del paso: marca el icono y el color del título. */
    status?: 'upcoming' | 'current' | 'completed';
    /** Mensaje de error bajo las notas. Pone el borde en rojo. */
    error?: string;
    /** Si se pasa, muestra el botón de quitar el paso (Figma: showClose). */
    onRemove?: () => void;
    /** Tamaño del título (12, 12, 14 y 14 px) y de las notas (12, 14, 16 y 16 px). */
    size?: 'xs' | 'sm' | 'md' | 'lg';
}

/** Tamaño del título. */
const titleSizes = { xs: 'text-xs', sm: 'text-xs', md: 'text-sm', lg: 'text-sm' };
/** Tamaño de las notas. */
const notesSizes = { xs: 'text-xs', sm: 'text-sm', md: 'text-base', lg: 'text-base' };

/**
 * Paso editable con título y notas (Figma: Step). Sirve para listas de pasos que se
 * escriben a mano, como el guion de una visita o cata. El resto de props van al
 * `textarea` de las notas.
 *
 * @example
 * <Step title="Recepción en la bodega" status="completed" value={notas} onChange={...} onRemove={quitar} />
 */
const Step = React.forwardRef<HTMLTextAreaElement, StepProps>(
    (
        {
            className,
            title,
            status = 'upcoming',
            error,
            onRemove,
            onTitleChange,
            titlePlaceholder = 'Título del paso',
            titleMaxLength,
            size = 'md',
            disabled,
            placeholder = 'Añade notas sobre este paso…',
            id,
            ...props
        },
        ref,
    ) => {
        const autoId = React.useId();
        const notesId = id ?? autoId;
        const errorId = `${notesId}-error`;
        return (
            <div
                aria-current={status === 'current' ? 'step' : undefined}
                className={cn(
                    'flex flex-col gap-2 rounded-sm border bg-card transition-colors has-[textarea:focus-visible,input:focus-visible]:outline-2 has-[textarea:focus-visible,input:focus-visible]:outline-offset-2 has-[textarea:focus-visible,input:focus-visible]:outline-ring',
                    size === 'lg' ? 'p-inset-md' : 'p-inset-sm',
                    error ? 'border-destructive' : 'border-input',
                    disabled && 'pointer-events-none bg-muted',
                    className,
                )}
            >
                <div className="flex items-center gap-gap-xs">
                    {status === 'completed' && (
                        <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
                    )}
                    {onTitleChange ? (
                        <input
                            type="text"
                            value={typeof title === 'string' ? title : ''}
                            onChange={(event) => onTitleChange(event.target.value)}
                            placeholder={titlePlaceholder}
                            maxLength={titleMaxLength}
                            disabled={disabled}
                            aria-label="Título del paso"
                            aria-invalid={!!error || undefined}
                            className={cn(
                                'min-w-0 flex-1 truncate bg-transparent outline-none placeholder:text-muted-foreground',
                                titleSizes[size],
                                status === 'current' ? 'font-semibold' : 'font-medium',
                                status === 'current' && !disabled
                                    ? 'text-foreground'
                                    : 'text-muted-foreground',
                            )}
                        />
                    ) : (
                        <label
                            htmlFor={notesId}
                            className={cn(
                                'flex-1 truncate',
                                titleSizes[size],
                                status === 'current' ? 'font-semibold' : 'font-medium',
                                status === 'current' && !disabled
                                    ? 'text-foreground'
                                    : 'text-muted-foreground',
                            )}
                        >
                            {title}
                            {status === 'completed' && (
                                <span className="sr-only"> (completado)</span>
                            )}
                        </label>
                    )}
                    {onRemove && (
                        <button
                            type="button"
                            onClick={onRemove}
                            aria-label="Quitar paso"
                            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                            <X aria-hidden="true" className="size-3" />
                        </button>
                    )}
                </div>
                <textarea
                    ref={ref}
                    id={notesId}
                    rows={1}
                    disabled={disabled}
                    placeholder={placeholder}
                    aria-label={onTitleChange ? 'Descripción del paso' : undefined}
                    aria-invalid={!!error || undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={cn(
                        'field-sizing-content min-h-6 resize-none bg-transparent font-medium text-foreground outline-none placeholder:text-muted-foreground disabled:text-muted-foreground',
                        notesSizes[size],
                    )}
                    {...props}
                />
                {error && (
                    <p
                        id={errorId}
                        role="alert"
                        className="flex items-center gap-gap-2xs text-xs text-destructive"
                    >
                        <CircleAlert aria-hidden="true" className="size-icon-xs shrink-0" />
                        {error}
                    </p>
                )}
            </div>
        );
    },
);
Step.displayName = 'Step';

export { Step };
