import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { passwordResetTokens, users } from '@/db/schema';
import { isResetTokenUsable } from '@/lib/auth/reset-token';

/** Columnas que deciden si un enlace sirve. */
const tokenColumns = {
    userId: passwordResetTokens.userId,
    expiresAt: passwordResetTokens.expiresAt,
    usedAt: passwordResetTokens.usedAt,
    isActive: users.isActive,
};

/** Cliente de BD o transacción donde se borra. */
type Deleter = Pick<typeof db, 'delete'>;

/**
 * Borra los enlaces de una cuenta.
 *
 * @param writer - El cliente de BD o la transacción.
 * @param userId - Id del usuario.
 */
export async function deleteResetTokens(writer: Deleter, userId: number): Promise<void> {
    await writer.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
}

/**
 * Guarda el enlace nuevo de una cuenta y anula los anteriores.
 *
 * @param userId - Id del usuario.
 * @param tokenHash - `hashResetToken(token)`.
 * @param expiresAt - `resetTokenExpiry()`.
 */
export async function replaceResetToken(
    userId: number,
    tokenHash: string,
    expiresAt: string,
): Promise<void> {
    await db.transaction(async (tx) => {
        await deleteResetTokens(tx, userId);
        await tx.insert(passwordResetTokens).values({ userId, tokenHash, expiresAt });
    });
}

/**
 * Para decidir qué pantalla enseñar. No gasta el enlace.
 *
 * @param tokenHash - Huella del token del enlace.
 * @returns `true` si existe, no ha caducado ni se ha usado y la cuenta está activa.
 */
export async function isResetLinkValid(tokenHash: string): Promise<boolean> {
    const [row] = await db
        .select(tokenColumns)
        .from(passwordResetTokens)
        .innerJoin(users, eq(users.id, passwordResetTokens.userId))
        .where(eq(passwordResetTokens.tokenHash, tokenHash));
    return !!row && row.isActive && isResetTokenUsable(row);
}

/**
 * Gasta el enlace y guarda la contraseña nueva en la misma transacción. La fila se bloquea, así que
 * dos peticiones a la vez no pueden usar el mismo enlace.
 *
 * @param tokenHash - Huella del token del enlace.
 * @param passwordHash - Hash bcrypt de la contraseña nueva.
 * @returns El id de la cuenta, o `null` si el enlace ya no sirve (no se cambia nada).
 */
export async function consumeResetToken(
    tokenHash: string,
    passwordHash: string,
): Promise<number | null> {
    return db.transaction(async (tx) => {
        const [row] = await tx
            .select(tokenColumns)
            .from(passwordResetTokens)
            .innerJoin(users, eq(users.id, passwordResetTokens.userId))
            .where(eq(passwordResetTokens.tokenHash, tokenHash))
            .for('update');
        if (!row || !row.isActive || !isResetTokenUsable(row)) return null;

        await tx
            .update(passwordResetTokens)
            .set({ usedAt: sql`CURRENT_TIMESTAMP` })
            .where(eq(passwordResetTokens.tokenHash, tokenHash));
        await tx.update(users).set({ passwordHash }).where(eq(users.id, row.userId));
        return row.userId;
    });
}
