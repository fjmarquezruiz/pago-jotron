import * as React from 'react';
import { cn } from '@/lib/utils';
import { HelperText } from '@/components/ui/helper-text';

/** Tamaño del texto de la leyenda. */
const legendSizes = { xs: 'text-xs', sm: 'text-xs', md: 'text-sm', lg: 'text-base' };

/** Propiedades de `Fieldset`. */
export interface FieldsetProps extends Omit<
    React.FieldsetHTMLAttributes<HTMLFieldSetElement>,
    'title'
> {
    /** Título del grupo (se pinta como `legend`). */
    legend?: React.ReactNode;
    /** Ayuda o error bajo el grupo. */
    helper?: React.ReactNode;
    invalid?: boolean;
    /** `horizontal` coloca los controles en fila; los `SwitchGroupItem` se reparten el ancho (Figma: orientation). */
    orientation?: 'vertical' | 'horizontal';
    /** Tamaño de la leyenda, la ayuda y las filas `SwitchGroupItem`. */
    size?: keyof typeof legendSizes;
}

/**
 * Grupo de controles con leyenda y ayuda (Figma: RadioGroup y SwitchGroup).
 * Usa `fieldset` y `legend`, así el lector de pantalla anuncia el título al entrar.
 *
 * @example
 * <Fieldset legend="Tipo de envío"><RadioGroup>...</RadioGroup></Fieldset>
 */
const Fieldset = React.forwardRef<HTMLFieldSetElement, FieldsetProps>(
    (
        {
            className,
            legend,
            helper,
            invalid,
            disabled,
            orientation = 'vertical',
            size = 'md',
            children,
            ...props
        },
        ref,
    ) => (
        <fieldset
            ref={ref}
            disabled={disabled}
            data-orientation={orientation}
            data-invalid={invalid}
            data-size={size}
            className={cn('group/fieldset flex min-w-0 flex-col gap-gap-xs', className)}
            {...props}
        >
            {legend && (
                <legend
                    className={cn('mb-gap-xs font-medium text-muted-foreground', legendSizes[size])}
                >
                    {legend}
                </legend>
            )}
            <div
                className={cn(
                    'flex gap-gap-sm has-data-[slot=switch-group-item]:gap-y-0',
                    orientation === 'horizontal'
                        ? 'flex-row flex-wrap has-data-[slot=switch-group-item]:gap-x-gap-lg'
                        : 'flex-col',
                )}
            >
                {children}
            </div>
            {helper && (
                <HelperText
                    size={size}
                    type={invalid ? 'error' : 'default'}
                    showIcon={invalid}
                    role={invalid ? 'alert' : undefined}
                >
                    {helper}
                </HelperText>
            )}
        </fieldset>
    ),
);
Fieldset.displayName = 'Fieldset';

/** Propiedades de `SwitchGroupItem`. */
export interface SwitchGroupItemProps {
    id: string;
    label: React.ReactNode;
    description?: React.ReactNode;
    /** El `Switch` de la fila. */
    children: React.ReactNode;
    className?: string;
}

/**
 * Fila de un grupo de interruptores (Figma: SwitchGroupItem): texto a la izquierda, switch a la
 * derecha y línea debajo. El tamaño del texto sale del `size` del `Fieldset`.
 * Pasa al `Switch` el mismo `id` y `aria-describedby={`${id}-description`}` si hay descripción.
 *
 * @example
 * <SwitchGroupItem id="news" label="Novedades" description="Un correo al mes">
 *     <Switch id="news" aria-describedby="news-description" />
 * </SwitchGroupItem>
 */
function SwitchGroupItem({ id, label, description, children, className }: SwitchGroupItemProps) {
    return (
        <div
            data-slot="switch-group-item"
            className={cn(
                'flex items-center justify-between gap-gap-sm border-b py-inset-sm group-data-[orientation=horizontal]/fieldset:min-w-60 group-data-[orientation=horizontal]/fieldset:flex-1',
                className,
            )}
        >
            <div className="flex flex-col gap-0.5">
                <label
                    htmlFor={id}
                    className="text-sm font-medium group-disabled/fieldset:text-muted-foreground group-data-[size=lg]/fieldset:text-base group-data-[size=xs]/fieldset:text-xs"
                >
                    {label}
                </label>
                {description && (
                    <p
                        id={`${id}-description`}
                        className="text-xs text-muted-foreground group-data-[size=lg]/fieldset:text-sm"
                    >
                        {description}
                    </p>
                )}
            </div>
            {children}
        </div>
    );
}

export { Fieldset, SwitchGroupItem };
