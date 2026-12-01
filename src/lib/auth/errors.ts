/**
 * Código con el que `authorize` avisa de que la cuenta está desactivada. NextAuth lo devuelve en
 * `signIn(...).error`; el login lo traduce a `ACCOUNT_DISABLED_MESSAGE`. Solo se lanza con la
 * contraseña correcta, para que nadie averigüe qué correos están registrados.
 */
export const ACCOUNT_DISABLED_ERROR = 'AccountDisabled';

/** Texto que ve el cliente cuya cuenta está desactivada. */
export const ACCOUNT_DISABLED_MESSAGE = 'Tu cuenta está desactivada. Escríbenos para reactivarla.';

/** Texto de cualquier otro fallo de acceso: no distingue correo inexistente de contraseña errónea. */
export const INVALID_CREDENTIALS_MESSAGE = 'Email o contraseña incorrectos';

/**
 * Mensaje de login para el `error` que devuelve `signIn`.
 *
 * @param error - Código de error de NextAuth.
 * @returns El aviso de cuenta desactivada o el genérico de credenciales.
 *
 * @example
 * loginErrorMessage('AccountDisabled'); // 'Tu cuenta está desactivada. Escríbenos para reactivarla.'
 */
export function loginErrorMessage(error: string): string {
    return error === ACCOUNT_DISABLED_ERROR
        ? ACCOUNT_DISABLED_MESSAGE
        : INVALID_CREDENTIALS_MESSAGE;
}
