import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { AlertTriangle, CircleCheck, CircleX, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/ui/button';

/** Variantes de estilo de la alerta. */
const alertVariants = cva(
    'relative flex w-full flex-col gap-gap-2xs rounded-sm border text-foreground',
    {
        variants: {
            type: {
                info: 'border-info bg-info-subtle [&_[data-slot=alert-icon]]:text-info [&_[data-slot=alert-title]]:text-info',
                success:
                    'border-success bg-success-subtle [&_[data-slot=alert-icon]]:text-success [&_[data-slot=alert-title]]:text-success',
                warning:
                    'border-warning bg-warning-subtle [&_[data-slot=alert-icon]]:text-warning [&_[data-slot=alert-title]]:text-warning',
                error: 'border-destructive bg-destructive-subtle [&_[data-slot=alert-icon]]:text-destructive [&_[data-slot=alert-title]]:text-destructive',
            },
            size: {
                sm: 'py-inset-xs pr-inset-xs pl-inset-sm text-xs',
                md: 'p-inset-md text-sm',
                lg: 'p-inset-lg text-base',
            },
        },
        defaultVariants: { type: 'info', size: 'md' },
    },
);

/** Por tamaño: hueco de la fila, icono, título, sangría del texto (icono + hueco) y botón de cerrar. */
const alertSizes = {
    sm: {
        row: 'gap-gap-xs',
        icon: 'size-icon-xs',
        title: 'text-sm',
        indent: 'pl-[calc(var(--spacing-icon-xs)+var(--gap-xs))]',
        close: 'xxs',
    },
    md: {
        row: 'gap-gap-sm',
        icon: 'size-icon-sm',
        title: 'text-sm',
        indent: 'pl-[calc(var(--spacing-icon-sm)+var(--gap-sm))]',
        close: 'xs',
    },
    lg: {
        row: 'gap-gap-md',
        icon: 'size-icon-md',
        title: 'text-base',
        indent: 'pl-[calc(var(--spacing-icon-md)+var(--gap-md))]',
        close: 'sm',
    },
} as const;

/** Icono de cada tipo de alerta. */
const icons = { info: Info, success: CircleCheck, warning: AlertTriangle, error: CircleX };

/** Propiedades de `Alert`. */
export interface AlertProps
    extends
        Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
        VariantProps<typeof alertVariants> {
    /** Título en negrita, del color del tipo. Sin título, el texto va en su sitio, junto al icono. */
    title?: React.ReactNode;
    /** Acciones bajo el texto, alineadas con él (por ejemplo, un botón "Reintentar"). */
    action?: React.ReactNode;
    /** Si se pasa, muestra el botón de cerrar (Figma: hasClose). */
    onClose?: () => void;
}

/**
 * Aviso persistente dentro de la página (Figma: Alert). El icono depende del tipo,
 * así el significado no va solo en el color. `error` y `warning` usan `role="alert"`.
 * Los botones de `action` miden `xxs` en un aviso `sm`, `xs` en `md` y `sm` en `lg`.
 *
 * @example
 * <Alert type="warning" title="Stock bajo">Quedan 3 botellas de este formato.</Alert>
 */
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
    ({ className, type, size, title, action, onClose, children, ...props }, ref) => {
        const t = type ?? 'info';
        const Icon = icons[t];
        const styles = alertSizes[size ?? 'md'];
        const description = children && <div data-slot="alert-description">{children}</div>;
        return (
            <div
                ref={ref}
                role={t === 'error' || t === 'warning' ? 'alert' : 'status'}
                className={cn(alertVariants({ type, size }), className)}
                {...props}
            >
                <div className={cn('flex items-center', styles.row)}>
                    <Icon
                        data-slot="alert-icon"
                        aria-hidden="true"
                        className={cn('shrink-0', styles.icon)}
                    />
                    <div className="min-w-0 flex-1">
                        {title ? (
                            <p
                                data-slot="alert-title"
                                className={cn('font-semibold', styles.title)}
                            >
                                {title}
                            </p>
                        ) : (
                            description
                        )}
                    </div>
                    {onClose && (
                        <IconButton
                            variant="ghost"
                            size={styles.close}
                            onClick={onClose}
                            aria-label="Cerrar aviso"
                        >
                            <X aria-hidden="true" />
                        </IconButton>
                    )}
                </div>
                {title && description && <div className={styles.indent}>{description}</div>}
                {action && (
                    <div className={cn('flex flex-wrap items-center', styles.row, styles.indent)}>
                        {action}
                    </div>
                )}
            </div>
        );
    },
);
Alert.displayName = 'Alert';

export { Alert, alertVariants };
