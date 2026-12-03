/** Cookie propia que guarda la decisión sobre las cookies (RNF7). */
export const CONSENT_COOKIE = 'cookie_consent';

/** Versión del texto del banner. Al subirla (nueva categoría o finalidad) se vuelve a preguntar. */
export const CONSENT_VERSION = 1;

/** Duración de la decisión: 180 días, en segundos. */
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 180;

/** Evento de `window` con el que el pie vuelve a abrir la configuración. */
export const OPEN_SETTINGS_EVENT = 'cookie-settings:open';

/** Decisión del visitante. Las cookies necesarias no se preguntan: siempre están activas. */
export interface Consent {
    analytics: boolean;
}

/**
 * Valor que se guarda en la cookie: `versión.analíticas`, p. ej. `1.0`.
 *
 * @param consent - La decisión.
 */
export function serializeConsent({ analytics }: Consent): string {
    return `${CONSENT_VERSION}.${analytics ? 1 : 0}`;
}

/**
 * Lee la decisión de una cadena de cookies (`document.cookie`).
 *
 * @param cookies - Pares `nombre=valor` separados por `;`.
 * @returns La decisión, o `null` si no hay, está mal escrita o es de otra versión.
 *
 * @example
 * readConsent('age_verified=1; cookie_consent=1.0'); // { analytics: false }
 */
export function readConsent(cookies: string): Consent | null {
    const value = cookies
        .split(';')
        .map((pair) => pair.trim())
        .find((pair) => pair.startsWith(`${CONSENT_COOKIE}=`))
        ?.slice(CONSENT_COOKIE.length + 1);
    const match = value?.match(/^(\d+)\.([01])$/);
    if (!match || Number(match[1]) !== CONSENT_VERSION) return null;
    return { analytics: match[2] === '1' };
}

/**
 * Cadena para asignar a `document.cookie` con la decisión.
 *
 * @param consent - La decisión.
 * @param secure - `true` si la página va por HTTPS.
 */
export function consentCookie(consent: Consent, secure: boolean): string {
    return `${CONSENT_COOKIE}=${serializeConsent(consent)}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${secure ? '; Secure' : ''}`;
}
