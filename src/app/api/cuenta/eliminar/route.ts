import { NextResponse } from 'next/server';
import { getSessionUserId } from '@/lib/auth/session';
import { deleteOwnAccount } from '@/lib/users/delete-account';

// Depende de la sesión de cada petición: nunca se genera ni se guarda de antemano.
export const dynamic = 'force-dynamic';

/** Respuesta JSON que ningún navegador ni intermediario guarda. */
function respond(body: unknown, status = 200) {
    return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Respuesta para las peticiones sin sesión. */
const NO_SESSION = { message: 'Inicia sesión para continuar' };

/**
 * Elimina la cuenta de la sesión (`getSessionUserId`): la desactiva (`is_active = false`) y conserva
 * pedidos, facturas y direcciones (`deleteOwnAccount`). No lleva cuerpo. Ruta privada: el middleware
 * ya responde 401 sin sesión, y aquí se vuelve a comprobar.
 *
 * Respuestas: 200 `{ message }`; 401 sin sesión o cuenta ya desactivada; 409 tiene un pedido en curso
 * o es el último administrador (el `message` dice cuál); 500 error interno. Tras el 200 el cliente
 * cierra la sesión.
 */
export async function POST() {
    try {
        const userId = await getSessionUserId();
        if (userId === null) return respond(NO_SESSION, 401);

        const result = await deleteOwnAccount(userId);
        if (result.ok) return respond({ message: 'Cuenta eliminada' });
        if (result.code === 'not_found') return respond(NO_SESSION, 401);
        return respond({ message: result.message }, 409);
    } catch (error) {
        console.error(error);
        return respond({ message: 'Error interno del servidor' }, 500);
    }
}
