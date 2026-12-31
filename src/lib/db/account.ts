import { and, asc, eq, notInArray } from 'drizzle-orm';
import { db } from '@/db';
import { orders, orderStatuses, users } from '@/db/schema';
import { ORDER_STATUS } from '@/lib/orders/status';

/** El cliente de BD o una transacción: las consultas de la cuenta valen con cualquiera de los dos. */
type Reader = Pick<typeof db, 'select'>;

/**
 * Fecha de nacimiento de la cuenta (`AAAA-MM-DD`), para rellenar los desplegables de Datos personales.
 * No sale en `getUserProfile`: el perfil del checkout no la necesita.
 *
 * @param userId - Id del usuario, el de la sesión (`getSessionUserId`).
 * @returns La fecha, o `null` si la cuenta no existe.
 */
export async function getUserBirthDate(userId: number): Promise<string | null> {
    const [row] = await db
        .select({ birthDate: users.birthDate })
        .from(users)
        .where(eq(users.id, userId));
    return row?.birthDate ?? null;
}

/**
 * Correo de la cuenta.
 *
 * @param reader - El cliente de BD o la transacción.
 * @param userId - Id del usuario.
 * @returns El correo, o `null` si la cuenta no existe.
 */
export async function getUserEmail(reader: Reader, userId: number): Promise<string | null> {
    const [row] = await reader
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, userId));
    return row?.email ?? null;
}

/**
 * Hash de la contraseña de la cuenta. Solo para comprobar la contraseña actual en el servidor: no
 * debe salir nunca en una respuesta.
 *
 * @param userId - Id del usuario, el de la sesión.
 * @returns El hash, o `null` si la cuenta no existe.
 */
export async function getUserPasswordHash(userId: number): Promise<string | null> {
    const [row] = await db
        .select({ passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.id, userId));
    return row?.passwordHash ?? null;
}

/**
 * Guarda el hash de una contraseña nueva.
 *
 * @param userId - Id del usuario, el de la sesión.
 * @param passwordHash - Hash bcrypt de la contraseña nueva.
 */
export async function setUserPasswordHash(userId: number, passwordHash: string): Promise<void> {
    await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

/** Cliente de BD o transacción donde se escribe. */
type Writer = Pick<typeof db, 'update'>;

/**
 * Da de baja la cuenta y borra sus datos personales (RGPD): `is_active = false`, correo sustituido
 * por `eliminado-<id>@invalid` (sigue siendo único y no es un correo real), nombre `Cuenta
 * eliminada` y apellidos, teléfono y NIF a `NULL`. La contraseña deja de servir porque ya no hay
 * correo con el que entrar. Los pedidos y las facturas se conservan: la factura lleva su propia copia.
 * Se llama dentro de la transacción de `deleteOwnAccount`.
 *
 * @param writer - La transacción en la que se escribe.
 * @param userId - Id del usuario.
 */
export async function anonymizeUser(writer: Writer, userId: number): Promise<void> {
    await writer
        .update(users)
        .set({
            isActive: false,
            email: `eliminado-${userId}@invalid`,
            name: 'Cuenta eliminada',
            lastName: null,
            phone: null,
            idCard: null,
        })
        .where(eq(users.id, userId));
}

/** Un pedido de la cuenta que aún no ha terminado. */
export interface OpenOrder {
    id: number;
    /** `order_statuses.name`, por ejemplo `En proceso`. */
    status: string;
}

/**
 * Pedido en curso más antiguo de una cuenta: cualquiera que no esté Entregado ni Anulado (un
 * Bloqueado o un Pendiente de pago también cuentan). Impide eliminar la cuenta.
 *
 * @param reader - El cliente de BD o la transacción en la que se comprueba.
 * @param userId - Id del usuario.
 * @returns El pedido, o `null` si no tiene ninguno en curso.
 */
export async function getOpenOrder(reader: Reader, userId: number): Promise<OpenOrder | null> {
    const [row] = await reader
        .select({ id: orders.id, status: orderStatuses.name })
        .from(orders)
        .innerJoin(orderStatuses, eq(orderStatuses.id, orders.statusId))
        .where(
            and(
                eq(orders.userId, userId),
                notInArray(orderStatuses.name, [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED]),
            ),
        )
        .orderBy(asc(orders.id))
        .limit(1);
    return row ?? null;
}
