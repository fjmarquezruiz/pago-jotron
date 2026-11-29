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
