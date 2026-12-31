import { getOrderEmailData } from '@/lib/db/queries';
import { getTransferDetails } from '@/lib/payments/transfer';
import { sendEmail, type EmailContent } from './send';
import {
    orderCancelledEmail,
    orderConfirmedEmail,
    orderDeliveredEmail,
    orderReadyForPickupEmail,
    orderShippedEmail,
    transferPendingEmail,
    transferReceivedEmail,
    type RefundNotice,
} from './templates';

/**
 * Lee el pedido, construye el correo y lo envía. Nada de aquí lanza ni se rechaza (CU3, excepción
 * del paso 12): si el correo falla, el pedido ya está hecho y no se toca; el error queda en el log.
 * Si `build` devuelve `null`, ese pedido no lleva este aviso.
 */
async function notify(
    orderId: number,
    build: (
        order: NonNullable<Awaited<ReturnType<typeof getOrderEmailData>>>,
    ) => EmailContent | null,
): Promise<void> {
    try {
        const order = await getOrderEmailData(orderId);
        if (order === null) {
            console.error(`[correo] El pedido ${orderId} no existe: no se envía el correo`);
            return;
        }
        const content = build(order);
        if (content !== null) await sendEmail({ to: order.email, ...content });
    } catch (error) {
        console.error(`[correo] Fallo preparando el correo del pedido ${orderId}`, error);
    }
}

/** Avisa al cliente de que su pedido está confirmado (RF7). */
export const notifyOrderConfirmed = (orderId: number) => notify(orderId, orderConfirmedEmail);

/** Envía los datos para pagar un pedido por transferencia recién hecho (MVP2). */
export const notifyTransferPending = (orderId: number) =>
    notify(orderId, (order) => transferPendingEmail(order, getTransferDetails()));

/** Avisa al cliente de que se ha recibido su transferencia (MVP2). */
export const notifyTransferReceived = (orderId: number) => notify(orderId, transferReceivedEmail);

/** Pedido Preparado: avisa solo si se recoge en la bodega; a domicilio se avisa al enviarlo. */
export const notifyOrderPrepared = (orderId: number) =>
    notify(orderId, (order) => (order.pickup ? orderReadyForPickupEmail(order) : null));

/** Pedido Enviado: avisa solo si va a domicilio; el de recogida ya se avisó al prepararlo. */
export const notifyOrderShipped = (orderId: number) =>
    notify(orderId, (order) => (order.pickup ? null : orderShippedEmail(order)));

/** Avisa al cliente de que su pedido consta como entregado y de dónde está la factura. */
export const notifyOrderDelivered = (orderId: number) => notify(orderId, orderDeliveredEmail);

/** Avisa al cliente de que su pedido se ha anulado y de qué pasa con el reembolso (RF8). */
export const notifyOrderCancelled = (orderId: number, refund: RefundNotice) =>
    notify(orderId, (order) => orderCancelledEmail(order, refund));
