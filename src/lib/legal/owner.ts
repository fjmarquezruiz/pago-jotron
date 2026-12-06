import { PICKUP_POINT } from '@/lib/pickup';

/** Texto visible de un dato que la bodega aún no ha dado. */
const PENDING = '[pendiente de completar]';

/**
 * Datos del titular de la web (LSSI art. 10). Único sitio con estos datos: los usan las páginas
 * legales. El domicilio es el del punto de recogida. Los demás no se inventan: están anotados en
 * pendientes hasta que la bodega los confirme.
 */
export const SITE_OWNER = {
    tradeName: PICKUP_POINT.name,
    legalName: PENDING,
    taxId: PENDING,
    registry: PENDING,
    email: PICKUP_POINT.email,
    address: `${PICKUP_POINT.street}, ${PICKUP_POINT.locality}`,
} as const;
