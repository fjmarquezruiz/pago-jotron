import { LOW_STOCK_THRESHOLD } from '@/lib/admin/dashboard';
import { ADMIN_ORDERS_PATH } from '@/lib/admin/orders';
import { ADMIN_PRODUCTS_PATH } from '@/lib/admin/products';
import { getCartLines, getOrderEmailData, type OrderEmailData } from '@/lib/db/queries';
import { sendEmail, type EmailContent } from './send';
import {
    staffBlockedOrdersEmail,
    staffLowStockEmail,
    staffNewOrderEmail,
    staffOrderCancelledEmail,
    staffPaymentIssueEmail,
    staffPendingRefundEmail,
    type PaymentIssue,
    type PendingRefund,
} from './staff-templates';

/**
 * Avisos para la bodega. Van a buzones compartidos del entorno, no a cada cuenta. Ninguno lanza: lo
 * que los origina ya está hecho y un correo que falla solo queda en el log.
 */

/** Buzón de un tipo de aviso; sin el suyo, el de contacto. */
function mailbox(name: 'ORDERS_TO' | 'STOCK_TO'): string | null {
    return process.env[name]?.trim() || process.env.CONTACT_TO?.trim() || null;
}

/** Dirección completa de una página del panel, o `null` si falta `NEXTAUTH_URL` o no es válida. */
function panelUrl(path: string): string | null {
    const base = process.env.NEXTAUTH_URL?.trim();
    return base && URL.canParse(path, base) ? new URL(path, base).toString() : null;
}

/** Construye el aviso y lo envía al buzón; `null` es que no hay nada que avisar. */
async function notifyStaff(
    box: 'ORDERS_TO' | 'STOCK_TO',
    build: () => Promise<EmailContent | null> | EmailContent | null,
): Promise<void> {
    try {
        const to = mailbox(box);
        if (to === null) {
            console.error(`[correo] Faltan ${box} y CONTACT_TO: no se avisa a la bodega`);
            return;
        }
        const content = await build();
        if (content !== null) await sendEmail({ to, ...content });
    } catch (error) {
        console.error('[correo] Fallo preparando un aviso para la bodega', error);
    }
}

/** Avisa de algo de un pedido, leyéndolo de la BD. */
const notifyAboutOrder = (
    orderId: number,
    build: (order: OrderEmailData, url: string | null) => EmailContent,
) =>
    notifyStaff('ORDERS_TO', async () => {
        const order = await getOrderEmailData(orderId);
        if (order === null) throw new Error(`El pedido ${orderId} no existe`);
        return build(order, panelUrl(`${ADMIN_ORDERS_PATH}/${orderId}`));
    });

/** Ha entrado un pedido. */
export const notifyStaffNewOrder = (orderId: number) =>
    notifyAboutOrder(orderId, staffNewOrderEmail);

/** El cliente ha cancelado su pedido. */
export const notifyStaffOrderCancelled = (orderId: number) =>
    notifyAboutOrder(orderId, staffOrderCancelledEmail);

/** Hay que devolver a mano el dinero de un pedido anulado. */
export const notifyStaffPendingRefund = (orderId: number, kind: PendingRefund) =>
    notifyAboutOrder(orderId, (order, url) => staffPendingRefundEmail(order, kind, url));

/** Hay que revisar a mano el cobro de un pedido. */
export const notifyStaffPaymentIssue = (
    orderId: number,
    paymentIntentId: string,
    issue: PaymentIssue,
) =>
    notifyStaff('ORDERS_TO', () =>
        staffPaymentIssueEmail(
            orderId,
            paymentIntentId,
            issue,
            panelUrl(`${ADMIN_ORDERS_PATH}/${orderId}`),
        ),
    );

/** Resumen del bloqueo automático; si no se bloqueó ni falló ninguno, no se envía. */
export async function notifyStaffBlockedOrders(result: {
    blocked: readonly number[];
    failed: readonly number[];
}): Promise<void> {
    if (result.blocked.length === 0 && result.failed.length === 0) return;
    await notifyStaff('ORDERS_TO', () =>
        staffBlockedOrdersEmail(result, panelUrl(ADMIN_ORDERS_PATH)),
    );
}

/**
 * Avisa de las presentaciones que una compra acaba de dejar por debajo de `LOW_STOCK_THRESHOLD` o
 * agotadas. Compara el stock de ahora con el de antes de la compra, así que no se repite en cada
 * venta (dos compras simultáneas podrían repetirlo o saltárselo: el panel siempre enseña el dato).
 *
 * @param sold - Lo que se ha vendido.
 */
export const notifyStaffLowStock = (sold: readonly { variantId: number; quantity: number }[]) =>
    notifyStaff('STOCK_TO', async () => {
        const quantityOf = new Map(sold.map((item) => [item.variantId, item.quantity]));
        const lines = (await getCartLines(sold.map((item) => item.variantId))).filter(
            ({ variantId, stock }) =>
                stock === 0 ||
                (stock < LOW_STOCK_THRESHOLD &&
                    stock + quantityOf.get(variantId)! >= LOW_STOCK_THRESHOLD),
        );
        return lines.length > 0 ? staffLowStockEmail(lines, panelUrl(ADMIN_PRODUCTS_PATH)) : null;
    });
