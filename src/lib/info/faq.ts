import { PICKUP_POINT } from '@/lib/pickup';

/** Sección de preguntas frecuentes. */
export interface FaqSection {
    /** Ancla de la sección (`/preguntas-frecuentes#envios`). */
    id: string;
    title: string;
    questions: { question: string; answer: string }[];
}

/**
 * Preguntas frecuentes (RF11). Las respuestas dicen lo que la tienda hace y lo que recogen las
 * condiciones de compra (`@/lib/legal/terms`): si cambia una cosa, hay que cambiar la otra.
 */
export const FAQ_SECTIONS: FaqSection[] = [
    {
        id: 'envios',
        title: 'Pedidos y envíos',
        questions: [
            {
                question: '¿Cuándo llegará mi pedido?',
                answer: 'El plazo depende de la modalidad de envío que elijas. Lo ves, junto con su precio, en la ficha del producto y durante la compra, antes de pagar.',
            },
            {
                question: '¿Enviáis fuera de España?',
                answer: 'No. Solo enviamos a la Península y Baleares.',
            },
            {
                question: '¿Puedo recoger mi pedido en la bodega?',
                answer: `Sí, sin coste. Elige la recogida en bodega durante la compra. Estamos en ${PICKUP_POINT.street}, ${PICKUP_POINT.locality}. Horario: ${PICKUP_POINT.hours.join('; ')}.`,
            },
            {
                question: '¿Puedo cancelar un pedido?',
                answer: 'Sí, desde Mi cuenta durante las 24 horas siguientes a la compra, mientras no se haya preparado. Te devolvemos el importe por el mismo medio de pago.',
            },
            {
                question: '¿Cómo puedo pagar?',
                answer: 'Con tarjeta, a través de Stripe. Los datos de tu tarjeta no pasan por nuestro servidor.',
            },
        ],
    },
    {
        id: 'productos',
        title: 'Productos',
        questions: [
            {
                question: '¿Cómo debo conservar el vino después de la entrega?',
                answer: 'Guárdalo en un lugar fresco y oscuro, con temperatura estable y sin vibraciones. Las botellas con corcho, mejor tumbadas.',
            },
            {
                question: '¿Hay una edad mínima para comprar?',
                answer: 'Sí, tienes que tener al menos 18 años. Al entregar el pedido se puede pedir un documento que lo acredite.',
            },
            {
                question: '¿Puedo programar una cata privada en la bodega?',
                answer: 'Sí. Las visitas privadas son con cita previa: escríbenos desde la página de contacto.',
            },
        ],
    },
    {
        id: 'devoluciones',
        title: 'Devoluciones',
        questions: [
            {
                question: '¿Qué pasa si una botella llega dañada?',
                answer: 'Avísanos desde la página de contacto y la reponemos o te devolvemos el dinero, sin coste para ti.',
            },
            {
                question: '¿Cuál es la política de devolución de botellas sin abrir?',
                answer: 'Puedes desistir de la compra en los 14 días naturales desde que recibes el pedido. Devuelve los productos en los 14 días siguientes a comunicarlo, sin abrir y en buen estado; los gastos directos de la devolución corren por tu cuenta. El detalle está en las condiciones de compra.',
            },
        ],
    },
];
