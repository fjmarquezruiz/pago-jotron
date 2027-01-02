import * as React from 'react';
import { CircleCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Estado de un paso. */
export type StepStatus = 'upcoming' | 'active' | 'completed' | 'error';

/** Paso que se muestra en el stepper. */
export interface Step {
    label: string;
    description?: string;
    /** Icono en lugar del número (Figma: StepItem icon). */
    icon?: React.ReactNode;
}

/** Propiedades de `Stepper`. */
export interface StepperProps extends React.OlHTMLAttributes<HTMLOListElement> {
    steps: Step[];
    /** Índice (desde 0) del paso activo. Los anteriores se marcan como completados. */
    current: number;
    /**
     * Índice de un paso con error, si lo hay (Figma: StepItem status=error): indicador en
     * `destructive-subtle` con su número, sin icono, y la etiqueta en `destructive`.
     */
    errorStep?: number;
    orientation?: 'horizontal' | 'vertical';
    /** `progress-bar`: indicador centrado entre dos barras y el texto debajo (Figma: style). */
    variant?: 'default' | 'progress-bar';
    /** Tamaño del indicador: sm 24, md 32, lg 40, xl 44 px. */
    size?: 'sm' | 'md' | 'lg' | 'xl';
    /**
     * Atenúa los indicadores al 40 % (Figma: StepItem state=disabled). Para cuando el proceso no
     * está en marcha, por ejemplo el checkout con el carrito vacío.
     */
    disabled?: boolean;
    /**
     * Seguimiento de un pedido (Figma: account-order-*, `checkout-steps`): el paso `current` es el
     * último ALCANZADO y se ve completado (con check), no activo. Los pasos por venir atenúan su
     * indicador al 40 %. Los pasos van centrados con su texto y los conectores ocupan el espacio
     * que sobra entre ellos. Solo en horizontal y sin `variant="progress-bar"`.
     */
    tracking?: boolean;
}

/** Tamaño del indicador. */
const indicatorSizes = {
    sm: 'size-6 text-xs [&_svg]:size-icon-3xs',
    md: 'size-8 text-sm [&_svg]:size-icon-xs',
    lg: 'size-10 text-base [&_svg]:size-icon-sm',
    xl: 'size-control-lg text-lg [&_svg]:size-icon-md',
};
/** El check de los pasos completados es algo mayor que el icono en sm y md. */
const completedSizes = {
    sm: '[&_svg]:size-icon-xs',
    md: '[&_svg]:size-icon-sm',
    lg: '[&_svg]:size-icon-sm',
    xl: '[&_svg]:size-icon-md',
};
/** Tamaño de la etiqueta. */
const labelSizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-base', xl: 'text-lg' };
/** Tamaño de la descripción. */
const descSizes = { sm: 'text-xs', md: 'text-xs', lg: 'text-sm', xl: 'text-base' };
/** Hueco entre pasos en horizontal. */
const listGap = { sm: 'gap-gap-xs', md: 'gap-gap-xs', lg: 'gap-gap-sm', xl: 'gap-gap-xs' };
/** Hueco entre indicador, texto y conector dentro de un paso. */
const itemGap = {
    horizontal: { sm: 'gap-gap-xs', md: 'gap-gap-xs', lg: 'gap-gap-sm', xl: 'gap-gap-md' },
    vertical: { sm: 'gap-gap-sm', md: 'gap-gap-md', lg: 'gap-5', xl: 'gap-gap-lg' },
};
/** En vertical la distancia entre pasos es el relleno inferior del texto. */
const verticalPadding = { sm: 'pb-inset-xl', md: 'pb-inset-2xl', lg: 'pb-10', xl: 'pb-12' };

/**
 * Pasos de un proceso (Figma: Stepper), por ejemplo el checkout.
 * `variant="progress-bar"` centra cada indicador entre dos barras con el texto debajo.
 * Es una lista ordenada; el paso activo lleva `aria-current="step"`.
 *
 * Conectores (criterio único, el de Figma en carrito, datos, pago y confirmar): el tramo que llega a
 * un paso ya alcanzado va en `brand` al 20 %; el que llega a un paso por venir o con error, en
 * `primary` al 10 %. Es decir, el tramo tras el paso `i` es `brand/20` si `i + 1 <= current` y el
 * paso `i + 1` no es el del error.
 * En horizontal y en móvil solo se ve el texto del paso activo (el resto queda para lectores de pantalla).
 *
 * @example
 * <Stepper steps={[{ label: 'Envío' }, { label: 'Pago' }, { label: 'Confirmación' }]} current={1} />
 */
const Stepper = React.forwardRef<HTMLOListElement, StepperProps>(
    (
        {
            className,
            steps,
            current,
            errorStep,
            orientation = 'horizontal',
            variant = 'default',
            size = 'md',
            disabled = false,
            tracking: trackingProp = false,
            ...props
        },
        ref,
    ) => {
        const bar = variant === 'progress-bar' && orientation === 'horizontal';
        const tracking = trackingProp && !bar && orientation === 'horizontal';
        const barHeight = size === 'lg' || size === 'xl' ? 'h-[3px]' : 'h-0.5';
        return (
            <ol
                ref={ref}
                className={cn(
                    'flex',
                    orientation === 'horizontal' ? 'flex-row' : 'flex-col',
                    orientation === 'horizontal' && !bar && 'items-center',
                    orientation === 'horizontal' &&
                        !bar &&
                        (tracking ? 'gap-gap-sm' : listGap[size]),
                    className,
                )}
                {...props}
            >
                {steps.map((step, i) => {
                    const status: StepStatus =
                        i === errorStep
                            ? 'error'
                            : i < current || (tracking && i === current)
                              ? 'completed'
                              : i === current
                                ? 'active'
                                : 'upcoming';
                    const isLast = i === steps.length - 1;
                    const isFirst = i === 0;
                    const isCurrent = i === current && status !== 'error';
                    // Llega a un paso alcanzado: marca al 20 %; si no (por venir o con error), tinta al 10 %.
                    const connector = cn(
                        i + 1 <= current && i + 1 !== errorStep ? 'bg-brand/20' : 'bg-primary/10',
                        disabled && 'opacity-40',
                    );
                    const indicator = (
                        <span
                            className={cn(
                                'flex shrink-0 items-center justify-center rounded-full font-medium',
                                orientation === 'vertical' && size === 'xl'
                                    ? 'size-10 text-base [&_svg]:size-icon-sm'
                                    : indicatorSizes[size],
                                status === 'completed' &&
                                    (bar ? '[&_svg]:size-icon-xs' : completedSizes[size]),
                                bar && 'absolute',
                                bar && status === 'upcoming' && 'border-2',
                                bar && status === 'active' && 'ring-4 ring-brand',
                                bar && status === 'error' && 'border-2 border-destructive',
                                (disabled || (tracking && status === 'upcoming')) && 'opacity-40',
                                status === 'upcoming' &&
                                    cn(
                                        'border-input bg-muted text-muted-foreground',
                                        !bar && 'border',
                                    ),
                                (status === 'active' || status === 'completed') &&
                                    'bg-brand text-brand-foreground',
                                status === 'error' && 'bg-destructive-subtle text-destructive',
                            )}
                        >
                            {status === 'completed' ? (
                                <CircleCheck aria-hidden="true" />
                            ) : (
                                (step.icon ?? i + 1)
                            )}
                            <span className="sr-only">
                                {status === 'completed'
                                    ? ' (completado)'
                                    : status === 'error'
                                      ? ' (con error)'
                                      : ''}
                            </span>
                        </span>
                    );
                    return (
                        <React.Fragment key={step.label}>
                            <li
                                aria-current={
                                    status === 'active' || (tracking && isCurrent)
                                        ? 'step'
                                        : undefined
                                }
                                className={cn(
                                    'flex',
                                    bar ? 'gap-2' : itemGap[orientation][size],
                                    bar
                                        ? 'relative flex-1 flex-col items-center text-center'
                                        : tracking
                                          ? 'flex-none items-center'
                                          : orientation === 'horizontal'
                                            ? 'flex-1 items-center'
                                            : 'items-stretch',
                                    !bar && isLast && 'flex-none',
                                    // Figma: el último paso de tamaño lg mide 128 px fijos.
                                    !bar &&
                                        isLast &&
                                        size === 'lg' &&
                                        orientation === 'horizontal' &&
                                        'sm:w-32',
                                )}
                            >
                                {bar && (
                                    <span aria-hidden="true" className="flex w-full items-center">
                                        <span
                                            className={cn(
                                                barHeight,
                                                'flex-1',
                                                isFirst
                                                    ? 'invisible'
                                                    : i <= current
                                                      ? 'bg-brand'
                                                      : 'bg-muted',
                                            )}
                                        />
                                        <span
                                            className={cn('rounded-full', indicatorSizes[size])}
                                        />
                                        <span
                                            className={cn(
                                                barHeight,
                                                'flex-1',
                                                isLast
                                                    ? 'invisible'
                                                    : i < current
                                                      ? 'bg-brand'
                                                      : 'bg-muted',
                                            )}
                                        />
                                    </span>
                                )}
                                {orientation === 'vertical' ? (
                                    <span className="flex flex-col items-center">
                                        {indicator}
                                        {!isLast && (
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'flex-1',
                                                    size === 'lg' || size === 'xl'
                                                        ? 'w-0.5'
                                                        : 'w-px',
                                                    connector,
                                                )}
                                            />
                                        )}
                                    </span>
                                ) : (
                                    indicator
                                )}
                                <span
                                    className={cn(
                                        'flex min-w-0 flex-col',
                                        orientation === 'vertical' &&
                                            !isLast &&
                                            verticalPadding[size],
                                        (bar || size === 'lg' || size === 'xl') && 'gap-0.5',
                                        orientation === 'horizontal' &&
                                            status !== 'active' &&
                                            !(tracking && isCurrent) &&
                                            'max-sm:sr-only',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'font-medium',
                                            labelSizes[size],
                                            status === 'upcoming' && 'text-muted-foreground',
                                            status === 'error' && 'text-destructive',
                                            (status === 'active' || status === 'completed') &&
                                                (disabled
                                                    ? 'text-muted-foreground'
                                                    : 'text-foreground'),
                                        )}
                                    >
                                        {step.label}
                                    </span>
                                    {step.description && (
                                        <span
                                            className={cn('text-muted-foreground', descSizes[size])}
                                        >
                                            {step.description}
                                        </span>
                                    )}
                                </span>
                                {!bar && !tracking && !isLast && orientation === 'horizontal' && (
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            size === 'sm' ? 'h-px' : 'h-0.5',
                                            'min-w-2 flex-1',
                                            connector,
                                        )}
                                    />
                                )}
                            </li>
                            {tracking && !isLast && (
                                // Conector entre pasos (solo seguimiento): `li` decorativo que ocupa lo que sobra.
                                <li
                                    aria-hidden="true"
                                    className={cn(
                                        size === 'sm' ? 'h-px' : 'h-0.5',
                                        'min-w-2 flex-1',
                                        connector,
                                    )}
                                />
                            )}
                        </React.Fragment>
                    );
                })}
            </ol>
        );
    },
);
Stepper.displayName = 'Stepper';

export { Stepper };
