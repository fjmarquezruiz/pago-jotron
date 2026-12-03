import { SITE_OWNER } from './owner';
import type { LegalDocument } from './types';

/**
 * Condiciones de compra y devoluciones (RF11). Borrador: los compromisos comerciales (gastos de
 * devolución, zonas de envío) tiene que confirmarlos la bodega.
 */
export const PURCHASE_TERMS: LegalDocument = {
    path: '/condiciones',
    title: 'Condiciones de compra',
    updatedAt: '2026-12-03',
    sections: [
        {
            id: 'vendedor',
            title: 'Quién vende',
            blocks: [
                `${SITE_OWNER.tradeName} (razón social: ${SITE_OWNER.legalName}; CIF: ${SITE_OWNER.taxId}), con domicilio en ${SITE_OWNER.address}.`,
            ],
        },
        {
            id: 'edad',
            title: 'Edad mínima',
            blocks: [
                'Tienes que tener al menos 18 años para comprar. Al entregar el pedido se puede pedir un documento que lo acredite.',
            ],
        },
        {
            id: 'pedido',
            title: 'Pedido, precios y pago',
            blocks: [
                'Para comprar necesitas una cuenta. Los precios están en euros e incluyen el IVA. Los gastos de envío se muestran antes de pagar.',
                'El pago es con tarjeta, a través de Stripe. Solo cobramos después de comprobar que hay existencias. Al confirmar el pedido te enviamos un correo con el resumen.',
            ],
        },
        {
            id: 'envios',
            title: 'Envíos y recogida',
            blocks: [
                'Enviamos solo dentro de España peninsular. El plazo y el precio de cada modalidad se muestran en la ficha del producto y durante la compra.',
                'También puedes recoger tu pedido en la bodega sin coste.',
            ],
        },
        {
            id: 'cancelacion',
            title: 'Cancelación del pedido',
            blocks: [
                'Puedes cancelar tu pedido desde Mi cuenta durante las 24 horas siguientes a la compra, mientras no se haya preparado. Te devolvemos el importe por el mismo medio de pago.',
            ],
        },
        {
            id: 'desistimiento',
            title: 'Desistimiento y devoluciones',
            blocks: [
                'Como consumidor, puedes desistir de la compra sin dar explicaciones en un plazo de 14 días naturales desde que recibes el pedido, según el Real Decreto Legislativo 1/2007.',
                `Para hacerlo, comunícanoslo con una declaración clara a ${SITE_OWNER.email} o a nuestro domicilio, y devuelve los productos en los 14 días siguientes, sin abrir y en buen estado. Los gastos directos de la devolución corren por tu cuenta.`,
                'Te reembolsamos lo pagado, incluidos los gastos de envío estándar, en un máximo de 14 días desde que nos lo comunicas. Podemos esperar a recibir los productos o la prueba de que los has enviado.',
                'No hay derecho de desistimiento sobre productos precintados que no se puedan devolver por razones de salud o higiene una vez abiertos, ni en los demás casos que excluye la ley.',
            ],
        },
        {
            id: 'garantia',
            title: 'Productos dañados y garantía',
            blocks: [
                'Si el pedido llega dañado o no es lo que compraste, avísanos y lo reponemos o te devolvemos el dinero sin coste para ti. Además, tienes la garantía legal.',
            ],
        },
        {
            id: 'reclamaciones',
            title: 'Reclamaciones',
            blocks: [
                `Puedes reclamar escribiendo a ${SITE_OWNER.email} o pidiendo la hoja de reclamaciones en la bodega. También puedes acudir a los servicios de consumo de la Junta de Andalucía. Se aplica la legislación española.`,
            ],
        },
    ],
};
