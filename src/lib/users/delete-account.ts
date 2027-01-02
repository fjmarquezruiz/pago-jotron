import { db } from '@/db';
import { anonymizeUser, getOpenOrder, getUserEmail } from '@/lib/db/account';
import { lockActiveAdminIds, lockUserAccess } from '@/lib/db/admin-users';
import { deleteResetTokens } from '@/lib/db/password-reset';
import { insertAuditLogQuery } from '@/lib/db/queries';
import { sendEmail } from '@/lib/emails/send';
import { accountDeletedEmail } from '@/lib/emails/templates';
import { userNumber } from '@/lib/admin/users';
import { orderNumber } from '@/lib/orders/format';
import { leavesNoAdmin } from './last-admin';

/** Motivos por los que no se puede dar de baja una cuenta. */
export type DeleteAccountFailureCode = 'not_found' | 'open_orders' | 'last_admin';

/** Resultado de la baja de una cuenta. */
export type DeleteAccountResult =
    { ok: true } | { ok: false; code: DeleteAccountFailureCode; message: string };

/** Resultado fallido con su código y mensaje. */
const fail = (code: DeleteAccountFailureCode, message: string): DeleteAccountResult => ({
    ok: false,
    code,
    message,
});

/**
 * Texto de aviso de Datos personales cuando hay un pedido en curso (Figma: delete-account-section).
 *
 * @param order - El pedido en curso.
 * @returns Por ejemplo `No puedes eliminar tu cuenta mientras tengas pedidos en curso (pedido #PJ-12, En proceso). Podrás hacerlo cuando se entreguen o se anulen.`
 */
export function openOrdersMessage(order: { id: number; status: string }): string {
    return `No puedes eliminar tu cuenta mientras tengas pedidos en curso (pedido #${orderNumber(order.id)}, ${order.status}). Podrás hacerlo cuando se entreguen o se anulen.`;
}

/**
 * Elimina la cuenta de quien la pide: la DESACTIVA (`is_active = false`) y anonimiza nombre,
 * apellidos, teléfono, NIF y correo (`anonymizeUser`). Los pedidos, las facturas (que llevan su
 * propia copia de los datos) y las direcciones se conservan, y la cuenta ya no puede entrar
 * (`getSessionUserId`).
 *
 * Todo en UNA transacción, en el mismo orden que `changeUserAccess` (administradores y luego la
 * cuenta): se rechaza si tiene un pedido en curso (`open_orders`: no Entregado ni Anulado) o si es el
 * último administrador activo (`last_admin`, RF12), y se anota en `audit_logs`. Una cuenta que ya
 * estaba desactivada responde `not_found`. Tras el `COMMIT` se avisa al correo que tenía la cuenta.
 *
 * @param userId - Cuenta de la sesión.
 * @returns El resultado, sin lanzar por reglas de negocio.
 * @throws Errores inesperados de la BD (la ruta responde 500).
 *
 * @example
 * const result = await deleteOwnAccount(12);
 * if (!result.ok) return respond({ message: result.message }, 409);
 */
export async function deleteOwnAccount(userId: number): Promise<DeleteAccountResult> {
    let email: string | null = null;
    const result = await db.transaction(async (tx): Promise<DeleteAccountResult> => {
        const activeAdminIds = await lockActiveAdminIds(tx);
        const account = await lockUserAccess(tx, userId);
        if (account === null || !account.isActive) return fail('not_found', 'La cuenta no existe');

        const open = await getOpenOrder(tx, userId);
        if (open !== null) return fail('open_orders', openOrdersMessage(open));

        if (leavesNoAdmin({ activeAdminIds, target: account, change: { isActive: false } }))
            return fail('last_admin', 'Siempre debe quedar al menos un administrador');

        // Antes de anonimizar: después ya no hay a quién escribir.
        email = await getUserEmail(tx, userId);
        await anonymizeUser(tx, userId);
        await deleteResetTokens(tx, userId);
        await insertAuditLogQuery(tx, {
            userId,
            action: `Usuario ${userNumber(userId)}: desactivada`,
            details: `cuenta ${userId}; la elimina el propio cliente desde Datos personales; datos personales anonimizados`,
        });
        return { ok: true };
    });
    // `sendEmail` no lanza: si el correo falla, la cuenta ya está eliminada.
    if (result.ok && email !== null) await sendEmail({ to: email, ...accountDeletedEmail() });
    return result;
}
