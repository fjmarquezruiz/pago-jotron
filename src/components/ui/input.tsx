import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** Estilos compartidos por Input, Textarea y el trigger de Select. */
const controlBase =
    'w-full min-w-0 rounded-sm border border-input bg-card text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive';

/** Variantes de estilo de `input`. */
const inputVariants = cva(controlBase, {
    variants: {
        size: {
            xs: 'h-control-xs px-inset-sm text-xs',
            sm: 'h-control-sm px-inset-sm text-sm',
            md: 'h-control-md px-inset-lg text-sm',
            lg: 'h-control-lg px-inset-xl text-base',
        },
    },
    defaultVariants: { size: 'md' },
});

/** Inicio del texto: margen del campo + icono + separación. */
const iconPadding = {
    xs: {
        start: 'pl-[calc(var(--inset-sm)+0.875rem+var(--gap-xs))]',
        end: 'pr-[calc(var(--inset-sm)+0.875rem+var(--gap-xs))]',
    },
    sm: {
        start: 'pl-[calc(var(--inset-sm)+1rem+var(--gap-xs))]',
        end: 'pr-[calc(var(--inset-sm)+1rem+var(--gap-xs))]',
    },
    md: {
        start: 'pl-[calc(var(--inset-lg)+1.25rem+var(--gap-xs))]',
        end: 'pr-[calc(var(--inset-lg)+1.25rem+var(--gap-xs))]',
    },
    lg: {
        start: 'pl-[calc(var(--inset-xl)+1.25rem+var(--gap-xs))]',
        end: 'pr-[calc(var(--inset-xl)+1.25rem+var(--gap-xs))]',
    },
} as const;

/** Distancia del icono al borde (la del texto) y tamaño del icono. */
const iconSide = {
    xs: 'px-inset-sm [&_svg]:size-icon-2xs',
    sm: 'px-inset-sm [&_svg]:size-icon-xs',
    md: 'px-inset-lg [&_svg]:size-icon-sm',
    lg: 'px-inset-xl [&_svg]:size-icon-sm',
} as const;

/** Propiedades de `Input`. */
export interface InputProps
    extends
        Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
        VariantProps<typeof inputVariants> {
    /** Icono decorativo al inicio (por ejemplo, `<Mail />`). */
    startIcon?: React.ReactNode;
    /** Icono o botón al final (por ejemplo, mostrar contraseña). */
    endIcon?: React.ReactNode;
    /**
     * Clases del propio campo. Con `startIcon` o `endIcon`, `className` va al contenedor; esto sirve,
     * por ejemplo, para dejar más sitio a la derecha si al final va un texto y no un icono.
     */
    inputClassName?: string;
}

/**
 * Campo de texto de una línea (Figma: InputField). Compatible con `register()` de
 * React Hook Form gracias a `forwardRef` (React 18).
 *
 * @example
 * <Input type="email" startIcon={<Mail />} placeholder="tu@correo.es" {...register('email')} />
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, inputClassName, size, type = 'text', startIcon, endIcon, ...props }, ref) => {
        const s = size ?? 'md';
        const input = (
            <input
                ref={ref}
                type={type}
                data-slot="input"
                className={cn(
                    inputVariants({ size }),
                    startIcon && iconPadding[s].start,
                    endIcon && iconPadding[s].end,
                    'file:mr-gap-xs file:border-0 file:bg-transparent file:font-medium file:text-foreground',
                    !startIcon && !endIcon && className,
                    inputClassName,
                )}
                {...props}
            />
        );
        if (!startIcon && !endIcon) return input;
        return (
            <div className={cn('relative w-full', className)}>
                {startIcon && (
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-y-0 left-0 flex items-center text-muted-foreground',
                            iconSide[s],
                        )}
                    >
                        {startIcon}
                    </span>
                )}
                {input}
                {endIcon && (
                    <span
                        className={cn(
                            'absolute inset-y-0 right-0 flex items-center text-muted-foreground',
                            iconSide[s],
                        )}
                    >
                        {endIcon}
                    </span>
                )}
            </div>
        );
    },
);
Input.displayName = 'Input';

export { Input, inputVariants, controlBase };
