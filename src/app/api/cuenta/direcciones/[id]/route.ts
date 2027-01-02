import { NextResponse } from 'next/server';
import { getSessionUserId } from '@/lib/auth/session';
import { ADDRESS_USER_FK, isMissingUserError } from '@/lib/db/errors';
import { deactivateUserAddress } from '@/lib/db/queries';
import { MAX_ID } from '@/lib/validations/ids';

// Depende de la sesión de cada petición: nunca se genera ni se guarda de antemano.
export const dynamic = 'force-dynamic';

/** Respuesta JSON que ningún navegador ni intermediario guarda: son datos personales de una cuenta. */
function respond(body: unknown, status = 200) {
    return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Respuesta para las peticiones sin sesión. */
const NO_SESSION = { message: 'Inicia sesión para continuar' };

/**
 * Elimina una dirección del cliente (RF3). Es una baja lógica (`is_active = false`): la fila se
 * conserva porque un pedido antiguo apunta a ella. La cuenta es siempre la de la sesión
 * (`getSessionUserId`): la dirección de otra cuenta no se toca.
 *
 * Respuestas: 200 `{ id }`; 400 el id no es válido; 401 sin sesión; 404 no existe, es de otra
 * cuenta o ya estaba eliminada; 500 error interno.
 */
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
    try {
        const userId = await getSessionUserId();
        if (userId === null) return respond(NO_SESSION, 401);

        const addressId = /^\d+$/.test(params.id) ? Number(params.id) : NaN;
        if (!Number.isSafeInteger(addressId) || addressId < 1 || addressId > MAX_ID)
            return respond({ message: 'El identificador de la dirección no es válido' }, 400);

        if (!(await deactivateUserAddress(userId, addressId)))
            return respond({ message: 'La dirección no existe' }, 404);
        return respond({ id: addressId });
    } catch (error) {
        if (isMissingUserError(error, ADDRESS_USER_FK)) return respond(NO_SESSION, 401);
        console.error(error);
        return respond({ message: 'Error interno del servidor' }, 500);
    }
}
