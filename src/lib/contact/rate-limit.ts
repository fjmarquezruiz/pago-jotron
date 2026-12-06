import { createHmac } from 'node:crypto';

/** Mensajes que una misma IP puede enviar dentro de la ventana. */
export const CONTACT_LIMIT = 5;

/** Duración de la ventana, en minutos. */
export const CONTACT_WINDOW_MINUTES = 60;

/**
 * IP de quien envía. En Vercel `x-forwarded-for` lo escribe la plataforma; la primera es la del
 * cliente. Sin cabecera (local) todos comparten el mismo cupo.
 *
 * @param headers - Cabeceras de la petición.
 */
export function clientIp(headers: Headers): string {
    return headers.get('x-forwarded-for')?.split(',')[0].trim() || 'desconocida';
}

/**
 * Huella de una IP: la tabla no guarda la IP en claro.
 *
 * @param ip - IP de quien envía.
 * @param secret - Clave del HMAC (`NEXTAUTH_SECRET`).
 * @returns 64 caracteres hexadecimales.
 */
export function hashIp(ip: string, secret: string): string {
    return createHmac('sha256', secret).update(ip).digest('hex');
}

/**
 * @param attempts - Envíos de esa IP dentro de la ventana, contando el actual.
 * @returns `true` si el actual ya no entra en el cupo.
 */
export function isOverLimit(attempts: number): boolean {
    return attempts > CONTACT_LIMIT;
}
