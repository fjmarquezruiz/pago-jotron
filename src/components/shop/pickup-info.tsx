import { PICKUP_POINT } from '@/lib/pickup';
import { cn } from '@/lib/utils';

/** Propiedades de `PickupInfo`. */
interface PickupInfoProps {
    /** `md`: la jerarquía de "Entrega a" del resumen; `sm`: la de las tarjetas del detalle. */
    size?: 'sm' | 'md';
}

/**
 * Dónde y cuándo recoger un pedido (`PICKUP_POINT`), con la misma tipografía que el bloque de
 * dirección al que sustituye.
 *
 * @example
 * <PickupInfo size="sm" />
 */
export function PickupInfo({ size = 'md' }: PickupInfoProps) {
    const title = size === 'md' ? 'text-base font-medium' : 'text-sm font-medium';
    const line = cn('text-muted-foreground', size === 'md' ? 'text-sm' : 'text-xs');
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
                <p className={title}>{PICKUP_POINT.name}</p>
                <p className={line}>{PICKUP_POINT.street}</p>
                <p className={line}>{PICKUP_POINT.locality}</p>
            </div>
            <div className="flex flex-col gap-1">
                <p className={title}>Horario</p>
                {PICKUP_POINT.hours.map((hours) => (
                    <p key={hours} className={line}>
                        {hours}
                    </p>
                ))}
            </div>
        </div>
    );
}
