import { formatCents, lineTotalCents, priceToCents } from '@/lib/cart/totals';
import { formatOrderMoment } from '@/lib/orders/dates';
import { transferParagraphs } from '@/lib/checkout/confirmation';
import { orderNumber } from '@/lib/orders/format';
import type { TransferDetails } from '@/lib/payments/transfer';
import { PICKUP_POINT } from '@/lib/pickup';
import type { OrderEmailData } from '@/lib/db/queries';
import type { ContactValues } from '@/lib/validations/contact';
import type { Role } from '@/types/auth';
import type { EmailContent as Content } from './send';

/**
 * Qué pasa con el dinero de un pedido anulado: el `RefundOutcome` de `changeOrderStatus` o
 * `transfer`, una transferencia ya cobrada que se devuelve a mano.
 */
export type RefundNotice = 'none' | 'done' | 'failed' | 'transfer';

/** Escapa el texto que viene de la BD antes de ponerlo en HTML. */
export function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** Nombre de la línea con la añada, si tiene. */
const lineLabel = ({ name, vintage }: OrderEmailData['lines'][number]) =>
    vintage === null ? name : `${name} ${vintage}`;

/** Marco común: tabla de una columna, estilos en línea (los clientes de correo ignoran las hojas). */
export function layout(title: string, paragraphs: string[], extra = ''): string {
    return `<!doctype html>
<html lang="es"><body style="margin:0;background:#f5f5f4;font-family:Helvetica,Arial,sans-serif;color:#1c1917">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:8px;padding:32px">
<tr><td>
<h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(title)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 12px;font-size:14px;line-height:1.5">${p}</p>`).join('\n')}
${extra}
<p style="margin:24px 0 0;font-size:12px;color:#78716c">Pago de Jotrón</p>
</td></tr></table></td></tr></table></body></html>`;
}

/** Tabla con las líneas del pedido, el envío y el total. */
export function summary(order: OrderEmailData): { html: string; text: string } {
    const rows = order.lines.map((line) => ({
        label: lineLabel(line),
        detail: `${line.quantity} × ${formatCents(priceToCents(line.unitPrice))}`,
        amount: formatCents(lineTotalCents(line.unitPrice, line.quantity)),
    }));
    const shipping = formatCents(priceToCents(order.shippingCost));
    const total = formatCents(priceToCents(order.total));
    const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;font-size:14px;border-top:1px solid #e7e5e4">
${rows
    .map(
        (r) =>
            `<tr><td style="padding:8px 0;border-bottom:1px solid #e7e5e4">${escapeHtml(r.label)}<br><span style="color:#78716c;font-size:12px">${r.detail}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #e7e5e4">${r.amount}</td></tr>`,
    )
    .join('\n')}
${order.pickup ? '' : `<tr><td style="padding:8px 0">Envío</td><td align="right" style="padding:8px 0">${shipping}</td></tr>`}
<tr><td style="padding:8px 0;font-weight:bold">Total (IVA incluido)</td><td align="right" style="padding:8px 0;font-weight:bold">${total}</td></tr>
</table>`;
    const text = [
        ...rows.map((r) => `- ${r.label}: ${r.detail} = ${r.amount}`),
        ...(order.pickup ? [] : [`Envío: ${shipping}`]),
        `Total (IVA incluido): ${total}`,
    ].join('\n');
    return { html, text };
}

/** Dónde y cuándo recoger, para los correos de un pedido de recogida; vacío si va a domicilio. */
function pickupInfo({ pickup }: OrderEmailData): { html: string; text: string[] } {
    if (!pickup) return { html: '', text: [] };
    const { name, street, locality, hours } = PICKUP_POINT;
    const lines = ['Recoger en:', name, street, locality, 'Horario:', ...hours];
    return {
        html: `<p style="margin:0 0 12px;font-size:14px;line-height:1.5">${lines.map(escapeHtml).join('<br>')}</p>`,
        text: [lines.join('\n')],
    };
}

/** `Hola Ana,` o, si la cuenta no tiene nombre, `Hola,`. */
const greeting = ({ name }: OrderEmailData) => (name?.trim() ? `Hola ${name.trim()},` : 'Hola,');

/** Une los párrafos de texto plano. */
export const plain = (...blocks: string[]) => blocks.join('\n\n');

/**
 * Correo de pedido confirmado (RF7): el pedido está hecho y, con tarjeta, cobrado.
 *
 * @param order - Datos del pedido (`getOrderEmailData`).
 * @returns Asunto y cuerpo (HTML y texto).
 */
export function orderConfirmedEmail(order: OrderEmailData): Content {
    const number = orderNumber(order.orderId);
    const { date } = formatOrderMoment(order.createdAt);
    const { html, text } = summary(order);
    const pickup = pickupInfo(order);
    const intro = `${greeting(order)} hemos recibido tu pedido ${number} del ${date} y ya lo estamos preparando.`;
    const next = order.pickup ? 'esté listo para recoger' : 'salga de la bodega';
    const outro = `Te avisaremos cuando ${next}. Puedes ver su estado en «Mi cuenta» → «Pedidos».`;
    return {
        subject: `Pedido ${number} confirmado`,
        html: layout(
            `Pedido ${number} confirmado`,
            [escapeHtml(intro)],
            `${html}${pickup.html}<p style="margin:0;font-size:14px">${escapeHtml(outro)}</p>`,
        ),
        text: plain(intro, text, ...pickup.text, outro),
    };
}

/**
 * Correo de transferencia recibida (MVP2): el pedido pasa de «Pendiente de pago» a «Confirmado».
 *
 * @param order - Datos del pedido (`getOrderEmailData`).
 * @returns Asunto y cuerpo (HTML y texto).
 */
export function transferReceivedEmail(order: OrderEmailData): Content {
    const number = orderNumber(order.orderId);
    const { html, text } = summary(order);
    const pickup = pickupInfo(order);
    const intro = `${greeting(order)} hemos recibido la transferencia de tu pedido ${number}. Ya está confirmado y lo estamos preparando.`;
    return {
        subject: `Transferencia recibida: pedido ${number}`,
        html: layout(`Transferencia recibida`, [escapeHtml(intro)], `${html}${pickup.html}`),
        text: plain(intro, text, ...pickup.text),
    };
}

/**
 * Correo de pedido por transferencia registrado: cuánto pagar, dónde y con qué concepto.
 *
 * @param order - Datos del pedido (`getOrderEmailData`).
 * @param details - Titular e IBAN, o `null` si no están configurados (se omiten).
 */
export function transferPendingEmail(
    order: OrderEmailData,
    details: TransferDetails | null,
): Content {
    const number = orderNumber(order.orderId);
    const { html, text } = summary(order);
    const [pending, ...data] = transferParagraphs(number, details);
    const intro = `${greeting(order)} hemos registrado tu pedido.`;
    const payment = [`Importe: ${formatCents(priceToCents(order.total))}`, ...data];
    return {
        subject: `Pedido ${number} pendiente de pago`,
        html: layout(
            `Pedido ${number} pendiente de pago`,
            [escapeHtml(intro), escapeHtml(pending), payment.map(escapeHtml).join('<br>')],
            html,
        ),
        text: plain(intro, pending, payment.join('\n'), text),
    };
}

/** Correo de pedido enviado a domicilio. */
export function orderShippedEmail(order: OrderEmailData): Content {
    const number = orderNumber(order.orderId);
    const { html, text } = summary(order);
    const intro = `${greeting(order)} tu pedido ${number} ha salido de la bodega y va de camino.`;
    return {
        subject: `Pedido ${number} enviado`,
        html: layout(`Pedido ${number} enviado`, [escapeHtml(intro)], html),
        text: plain(intro, text),
    };
}

/** Correo de pedido preparado que se recoge en la bodega, con dónde y cuándo. */
export function orderReadyForPickupEmail(order: OrderEmailData): Content {
    const number = orderNumber(order.orderId);
    const { html, text } = summary(order);
    const pickup = pickupInfo(order);
    const intro = `${greeting(order)} tu pedido ${number} ya está listo para recoger.`;
    return {
        subject: `Pedido ${number} listo para recoger`,
        html: layout(
            `Pedido ${number} listo para recoger`,
            [escapeHtml(intro)],
            `${html}${pickup.html}`,
        ),
        text: plain(intro, text, ...pickup.text),
    };
}

/** Correo de pedido entregado: dice dónde está la factura, que se emite al entregar. */
export function orderDeliveredEmail(order: OrderEmailData): Content {
    const number = orderNumber(order.orderId);
    const intro = `${greeting(order)} tu pedido ${number} consta como entregado. ¡Gracias por tu compra!`;
    const invoice = 'Puedes descargar la factura en «Mi cuenta» → «Pedidos».';
    const outro = 'Si hay algún problema con tu pedido, responde a este correo.';
    return {
        subject: `Pedido ${number} entregado`,
        html: layout(`Pedido ${number} entregado`, [intro, invoice, outro].map(escapeHtml)),
        text: plain(intro, invoice, outro),
    };
}

/** Frase sobre el dinero de un pedido anulado. */
function refundSentence(refund: RefundNotice, total: string): string {
    const amount = formatCents(priceToCents(total));
    if (refund === 'done')
        return `Te hemos devuelto ${amount} a la tarjeta con la que pagaste. Tu banco puede tardar unos días en mostrarlo.`;
    if (refund === 'failed')
        return `Estamos tramitando la devolución de ${amount} a tu tarjeta y te la haremos llegar lo antes posible.`;
    if (refund === 'transfer')
        return `Recibimos tu transferencia de ${amount}. Nos pondremos en contacto contigo para devolvértela.`;
    return 'No se ha hecho ningún cargo por este pedido.';
}

/**
 * Correo de pedido anulado, con el aviso del reembolso (RF8).
 *
 * @param order - Datos del pedido (`getOrderEmailData`).
 * @param refund - Qué pasó con el dinero: devuelto, pendiente (falló y se reintenta a mano),
 * transferencia por devolver o nada que devolver.
 * @returns Asunto y cuerpo (HTML y texto).
 */
export function orderCancelledEmail(order: OrderEmailData, refund: RefundNotice): Content {
    const number = orderNumber(order.orderId);
    const intro = `${greeting(order)} tu pedido ${number} ha sido anulado.`;
    const money = refundSentence(refund, order.total);
    const outro = 'Si tienes cualquier duda, responde a este correo.';
    return {
        subject: `Pedido ${number} anulado`,
        html: layout(`Pedido ${number} anulado`, [
            escapeHtml(intro),
            escapeHtml(money),
            escapeHtml(outro),
        ]),
        text: plain(intro, money, outro),
    };
}

/** Correo de bienvenida al crear una cuenta (RF2). */
export function welcomeEmail(): Content {
    const intro = 'Hola, tu cuenta en la tienda de Pago de Jotrón ya está creada.';
    const body =
        'Entra con tu correo y tu contraseña para hacer pedidos y consultarlos en «Mi cuenta» → «Pedidos».';
    const outro = 'Si no has creado tú esta cuenta, responde a este correo.';
    return {
        subject: 'Te damos la bienvenida a Pago de Jotrón',
        html: layout('Te damos la bienvenida', [intro, body, outro].map(escapeHtml)),
        text: plain(intro, body, outro),
    };
}

/**
 * Correo con el enlace para restablecer la contraseña (CU16).
 *
 * @param url - Enlace completo a `/auth/restablecer?token=…`.
 */
export function passwordResetEmail(url: string): Content {
    const intro = 'Hemos recibido una petición para restablecer la contraseña de tu cuenta.';
    const outro =
        'El enlace caduca en 1 hora y solo sirve una vez. Si no lo has pedido tú, ignora este correo.';
    return {
        subject: 'Restablece tu contraseña',
        html: layout('Restablece tu contraseña', [
            escapeHtml(intro),
            `<a href="${escapeHtml(url)}" style="color:#1c1917;font-weight:bold">Restablecer contraseña</a>`,
            escapeHtml(outro),
        ]),
        text: plain(intro, url, outro),
    };
}

/** Correo de aviso de que la contraseña ha cambiado (con el enlace o desde «Mi cuenta»). */
export function passwordChangedEmail(): Content {
    const intro = 'La contraseña de tu cuenta en la tienda de Pago de Jotrón se ha cambiado.';
    const body = 'Si has sido tú, no tienes que hacer nada.';
    const outro =
        'Si no has sido tú, crea una nueva con «¿Olvidaste tu contraseña?» en el inicio de sesión y responde a este correo.';
    return {
        subject: 'Tu contraseña ha cambiado',
        html: layout('Tu contraseña ha cambiado', [intro, body, outro].map(escapeHtml)),
        text: plain(intro, body, outro),
    };
}

/** Lo que Administración ha cambiado en una cuenta. */
export interface AccessNotice {
    /** Rol nuevo, si ha cambiado. */
    role?: { from: Role; to: Role };
    /** Estado nuevo, si ha cambiado. */
    isActive?: boolean;
}

/** Correo a la persona cuya cuenta ha cambiado de rol, se ha desactivado o se ha reactivado. */
export function accessChangedEmail({ role, isActive }: AccessNotice): Content {
    const paragraphs = [
        ...(role ? [`Tu rol en la tienda ha pasado de ${role.from} a ${role.to}.`] : []),
        ...(isActive === undefined
            ? []
            : [
                  isActive
                      ? 'Tu cuenta vuelve a estar activa: ya puedes iniciar sesión.'
                      : 'Tu cuenta se ha desactivado y no puedes iniciar sesión.',
              ]),
        'Si crees que es un error, responde a este correo.',
    ];
    const title =
        isActive === undefined
            ? 'Tu rol ha cambiado'
            : isActive
              ? 'Tu cuenta se ha reactivado'
              : 'Tu cuenta se ha desactivado';
    return {
        subject: title,
        html: layout(title, paragraphs.map(escapeHtml)),
        text: plain(...paragraphs),
    };
}

/** Último correo de una cuenta: el cliente la ha eliminado. */
export function accountDeletedEmail(): Content {
    const intro =
        'Hemos eliminado tu cuenta en la tienda de Pago de Jotrón y ya no se puede entrar con ella.';
    const body = 'Conservamos los datos de tus pedidos y facturas.';
    const outro = 'Si no lo has pedido tú, responde a este correo.';
    return {
        subject: 'Tu cuenta se ha eliminado',
        html: layout('Tu cuenta se ha eliminado', [intro, body, outro].map(escapeHtml)),
        text: plain(intro, body, outro),
    };
}

/**
 * Correo que recibe la bodega con un mensaje del formulario de contacto. "Responder" va a quien
 * escribió.
 *
 * @param values - Datos ya validados con `contactSchema`.
 */
export function contactEmail({ name, email, phone, subject, message }: ContactValues): Content {
    const fields = [
        `Nombre: ${name}`,
        `Correo: ${email}`,
        ...(phone ? [`Teléfono: ${phone}`] : []),
    ];
    return {
        subject: `Contacto web: ${subject}`,
        replyTo: email,
        html: layout(subject, [
            fields.map(escapeHtml).join('<br>'),
            escapeHtml(message).replace(/\r?\n/g, '<br>'),
        ]),
        text: [...fields, '', message].join('\n'),
    };
}
