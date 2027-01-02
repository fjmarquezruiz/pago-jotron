import type { OrderEmailData } from '@/lib/db/queries';
import { orderNumber } from '@/lib/orders/format';
import { BLOCK_AFTER_DAYS } from '@/lib/orders/status';
import type { EmailContent } from './send';
import { escapeHtml, layout, plain, summary } from './templates';

/** Correos para la bodega. Los del cliente están en `templates.ts`. */

/** Enlace al panel en HTML y en texto; vacío si no se conoce la dirección de la tienda. */
function panelLink(url: string | null, label: string): { html: string[]; text: string[] } {
    if (url === null) return { html: [], text: [] };
    return {
        html: [
            `<a href="${escapeHtml(url)}" style="color:#1c1917;font-weight:bold">${escapeHtml(label)}</a>`,
        ],
        text: [`${label}: ${url}`],
    };
}

/** Correo con un título, unos párrafos, el enlace al panel y, si se pasa, el resumen del pedido. */
function staffEmail(
    subject: string,
    paragraphs: string[],
    link: { html: string[]; text: string[] },
    table: { html: string; text: string } = { html: '', text: '' },
): EmailContent {
    return {
        subject,
        html: layout(subject, [...paragraphs.map(escapeHtml), ...link.html], table.html),
        text: plain(...paragraphs, ...link.text, ...(table.text ? [table.text] : [])),
    };
}

/** Pedido nuevo: ya cobrado (tarjeta) o a la espera de la transferencia. */
export function staffNewOrderEmail(order: OrderEmailData, url: string | null): EmailContent {
    const number = orderNumber(order.orderId);
    const payment =
        order.paymentMethod === 'Transferencia'
            ? 'Pago por transferencia: no lo prepares hasta confirmar el cobro.'
            : `Pago con ${order.paymentMethod.toLowerCase()}.`;
    const delivery = order.pickup ? 'Se recoge en la bodega.' : 'Envío a domicilio.';
    return staffEmail(
        `Nuevo pedido ${number}`,
        [`Ha entrado el pedido ${number}.`, payment, delivery],
        panelLink(url, 'Ver el pedido'),
        summary(order),
    );
}

/** El cliente ha cancelado su pedido. */
export function staffOrderCancelledEmail(order: OrderEmailData, url: string | null): EmailContent {
    const number = orderNumber(order.orderId);
    return staffEmail(
        `Pedido ${number} cancelado por el cliente`,
        [`El cliente ha cancelado el pedido ${number}. No hay que prepararlo.`],
        panelLink(url, 'Ver el pedido'),
        summary(order),
    );
}

/** Cómo se pagó el dinero que hay que devolver a mano. */
export type PendingRefund = 'card' | 'transfer';

/** Pedido anulado cuyo dinero no se ha devuelto solo. */
export function staffPendingRefundEmail(
    order: OrderEmailData,
    kind: PendingRefund,
    url: string | null,
): EmailContent {
    const number = orderNumber(order.orderId);
    return staffEmail(
        `URGENTE: devolver el dinero del pedido ${number}`,
        [
            `El pedido ${number} se ha anulado y hay que devolver el dinero a mano.`,
            kind === 'card'
                ? 'El reembolso automático a la tarjeta ha fallado: repítelo desde el panel de Stripe.'
                : 'Se pagó por transferencia: pide al cliente su IBAN y hazle la devolución.',
            `Correo del cliente: ${order.email}`,
        ],
        panelLink(url, 'Ver el pedido'),
        summary(order),
    );
}

/** Qué ha pasado con un cobro que hay que revisar a mano. */
export type PaymentIssue = 'unknown' | 'not_undone';

/** Texto de cada incidencia de pago. */
const PAYMENT_ISSUE_TEXT: Record<PaymentIssue, string> = {
    unknown:
        'No se sabe si la tarjeta se ha cobrado: el cobro falló y Stripe no responde. El pedido sigue Confirmado.',
    not_undone:
        'La tarjeta no se ha cobrado y el pedido no se ha podido anular: sigue Confirmado sin cobrar.',
};

/** Cobro que no se ha podido resolver. No lee el pedido: la BD puede ser lo que ha fallado. */
export function staffPaymentIssueEmail(
    orderId: number,
    paymentIntentId: string,
    issue: PaymentIssue,
    url: string | null,
): EmailContent {
    const number = orderNumber(orderId);
    return staffEmail(
        `URGENTE: revisar el cobro del pedido ${number}`,
        [
            PAYMENT_ISSUE_TEXT[issue],
            `No lo prepares hasta comprobarlo en Stripe. Pago: ${paymentIntentId}`,
        ],
        panelLink(url, 'Ver el pedido'),
    );
}

/** Resumen de una pasada del bloqueo automático. */
export function staffBlockedOrdersEmail(
    { blocked, failed }: { blocked: readonly number[]; failed: readonly number[] },
    url: string | null,
): EmailContent {
    /** Números de pedido separados por comas. */
    const list = (ids: readonly number[]) => ids.map(orderNumber).join(', ');
    return staffEmail(
        blocked.length > 0
            ? `Pedidos bloqueados: ${blocked.length}`
            : `Pedidos que no se han podido bloquear: ${failed.length}`,
        [
            ...(blocked.length > 0
                ? [
                      `Bloqueados por llevar más de ${BLOCK_AFTER_DAYS} días en el mismo estado: ${list(blocked)}.`,
                      'Revísalos y pásalos al estado siguiente o anúlalos.',
                  ]
                : []),
            ...(failed.length > 0
                ? [`No se han podido bloquear: ${list(failed)}. Se volverá a intentar mañana.`]
                : []),
        ],
        panelLink(url, 'Ver los pedidos'),
    );
}

/** Una presentación con pocas unidades. */
export interface LowStockLine {
    name: string;
    vintage: number | null;
    format: string;
    stock: number;
}

/** Presentaciones que una compra ha dejado con pocas unidades o agotadas. */
export function staffLowStockEmail(
    lines: readonly LowStockLine[],
    url: string | null,
): EmailContent {
    const soldOut = lines.every(({ stock }) => stock === 0);
    return staffEmail(
        soldOut ? 'Producto agotado' : 'Quedan pocas unidades',
        lines.map(({ name, vintage, format, stock }) => {
            const label = [name, vintage, `(${format})`].filter((part) => part !== null).join(' ');
            return `${label}: ${stock === 0 ? 'agotado' : `${stock} en stock`}`;
        }),
        panelLink(url, 'Ver los productos'),
    );
}
