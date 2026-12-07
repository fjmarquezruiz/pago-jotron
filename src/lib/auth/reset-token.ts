import { createHash, randomBytes } from 'node:crypto';

/** Minutos que dura el enlace de recuperación. */
export const RESET_TOKEN_MINUTES = 60;

/** Token nuevo del enlace: 32 bytes aleatorios en base64url. Solo viaja en el correo. */
export function generateResetToken(): string {
    return randomBytes(32).toString('base64url');
}

/**
 * Lo que se guarda en la BD en lugar del token.
 *
 * @param token - El token del enlace.
 * @returns SHA-256 en hexadecimal (64 caracteres).
 */
export function hashResetToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

/**
 * @param now - Momento en que se pide el enlace.
 * @returns La caducidad como `datetime` de MySQL en UTC (`AAAA-MM-DD HH:MM:SS`).
 */
export function resetTokenExpiry(now: Date = new Date()): string {
    const expiry = new Date(now.getTime() + RESET_TOKEN_MINUTES * 60_000);
    return expiry.toISOString().slice(0, 19).replace('T', ' ');
}

/**
 * @param token - Fila guardada: caducidad y uso, en UTC.
 * @param now - Momento en que se comprueba.
 * @returns `true` si no se ha usado y todavía no ha caducado.
 */
export function isResetTokenUsable(
    token: { expiresAt: string; usedAt: string | null },
    now: Date = new Date(),
): boolean {
    if (token.usedAt !== null) return false;
    return now.getTime() < Date.parse(`${token.expiresAt.replace(' ', 'T')}Z`);
}
