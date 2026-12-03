/**
 * Dónde y cuándo se recoge un pedido de recogida en bodega. Único sitio con estos datos: los usan
 * el resumen del checkout, la confirmación, el detalle del pedido (cliente y panel) y los correos.
 * Dirección y horario de la página de contacto del diseño (Figma: Contact details).
 */
export const PICKUP_POINT = {
    name: 'Pago de Jotrón',
    street: 'Camino de los Montes, km 5',
    locality: '29013 Málaga, España',
    hours: ['Lun - Vie 10:00 - 18:00', 'Sábado 10:00 - 14:00', 'Domingo Cerrado'],
} as const;
