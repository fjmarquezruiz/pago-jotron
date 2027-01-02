import { count, eq, lt, sql } from 'drizzle-orm';
import { db } from '@/db';
import { contactAttempts } from '@/db/schema';
import { CONTACT_WINDOW_MINUTES } from '@/lib/contact/rate-limit';

/** Inicio de la ventana en la que se cuentan los envíos de contacto. */
const windowStart = sql`CURRENT_TIMESTAMP - INTERVAL ${sql.raw(String(CONTACT_WINDOW_MINUTES))} MINUTE`;

/**
 * Anota un envío del formulario de contacto y cuenta los de esa huella dentro de la ventana. Anota
 * antes de contar para que dos peticiones a la vez no se cuelen las dos. De paso borra los que ya
 * han salido de la ventana.
 *
 * @param ipHash - Huella de la IP (`hashIp`).
 * @returns Envíos en la ventana, contando este.
 */
export async function registerContactAttempt(ipHash: string): Promise<number> {
    await db.delete(contactAttempts).where(lt(contactAttempts.createdAt, windowStart));
    await db.insert(contactAttempts).values({ ipHash });
    const [row] = await db
        .select({ total: count() })
        .from(contactAttempts)
        .where(eq(contactAttempts.ipHash, ipHash));
    return row.total;
}
