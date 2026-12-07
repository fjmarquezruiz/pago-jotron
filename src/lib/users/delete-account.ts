import { db } from '@/db';
import { anonymizeUser, getOpenOrder } from '@/lib/db/account';
import { lockActiveAdminIds, lockUserAccess } from '@/lib/db/admin-users';
import { deleteResetTokens } from '@/lib/db/password-reset';
import { insertAuditLogQuery } from '@/lib/db/queries';
import { userNumber } from '@/lib/admin/users';
import { orderNumber } from '@/lib/orders/format';
import { leavesNoAdmin } from './last-admin';

export type DeleteAccountFailureCode = 'not_found' | 'open_orders' | 'last_admin';

export type DeleteAccountResult =
    { ok: true } | { ok: false; code: DeleteAccountFailureCode; message: string };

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
 * estaba desactivada responde `not_found`.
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
    return db.transaction(async (tx) => {
        const activeAdminIds = await lockActiveAdminIds(tx);
        const account = await lockUserAccess(tx, userId);
        if (account === null || !account.isActive) return fail('not_found', 'La cuenta no existe');

        const open = await getOpenOrder(tx, userId);
        if (open !== null) return fail('open_orders', openOrdersMessage(open));

        if (leavesNoAdmin({ activeAdminIds, target: account, change: { isActive: false } }))
            return fail('last_admin', 'Siempre debe quedar al menos un administrador');

        await anonymizeUser(tx, userId);
        await deleteResetTokens(tx, userId);
        await insertAuditLogQuery(tx, {
            userId,
            action: `Usuario ${userNumber(userId)}: desactivada`,
            details: `cuenta ${userId}; la elimina el propio cliente desde Datos personales; datos personales anonimizados`,
        });
        return { ok: true } as const;
    });
}
