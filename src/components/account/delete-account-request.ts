/** Resultado de pedir la eliminación de la cuenta a `POST /api/cuenta/eliminar`. */
export type DeleteAccountOutcome =
    /** Cuenta desactivada: toca cerrar la sesión. */
    | { kind: 'deleted' }
    /** El servidor lo rechazó con 409 (pedido en curso o último administrador). */
    | { kind: 'rejected'; message: string }
    /** Cualquier otro fallo (sin red, sesión caducada, 500). */
    | { kind: 'error' };

/**
 * Pide al servidor que elimine (desactive) la cuenta de la sesión. Las reglas las comprueba el
 * servidor; aquí solo se interpreta la respuesta.
 *
 * @param request - `fetch` (inyectable para las pruebas).
 * @returns El resultado, sin lanzar nunca.
 *
 * @example
 * const outcome = await deleteAccountRequest();
 * if (outcome.kind === 'deleted') await signOut();
 */
export async function deleteAccountRequest(
    request: typeof fetch = fetch,
): Promise<DeleteAccountOutcome> {
    try {
        const response = await request('/api/cuenta/eliminar', { method: 'POST' });
        if (response.ok) return { kind: 'deleted' };
        const body = (await response.json().catch(() => null)) as { message?: unknown } | null;
        if (response.status === 409 && typeof body?.message === 'string')
            return { kind: 'rejected', message: body.message };
        return { kind: 'error' };
    } catch {
        return { kind: 'error' };
    }
}
