import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { getSessionUserId } from '@/lib/auth/session';
import { getUserPasswordHash, setUserPasswordHash } from '@/lib/db/account';
import { notifyPasswordChanged } from '@/lib/emails/account-emails';
import { passwordChangeSchema } from '@/lib/validations/password';

// Depende de la sesión de cada petición: nunca se genera ni se guarda de antemano.
export const dynamic = 'force-dynamic';

/** Respuesta JSON que ningún navegador ni intermediario guarda. */
function respond(body: unknown, status = 200) {
    return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Respuesta para las peticiones sin sesión. */
const NO_SESSION = { message: 'Inicia sesión para continuar' };

/** Rondas de bcrypt: las mismas que el registro (`/api/auth/registro`). */
const BCRYPT_ROUNDS = 10;

/**
 * Cambia la contraseña de la cuenta de la sesión (`getSessionUserId`). Pide la contraseña actual y
 * la comprueba en el servidor antes de guardar la nueva. Ruta privada: el middleware ya responde
 * 401 sin sesión, y aquí se vuelve a comprobar.
 *
 * Cuerpo: `{ currentPassword, newPassword }` (ver `passwordChangeSchema`). Respuestas: 200
 * `{ message }`; 400 cuerpo no válido, contraseña nueva que no cumple los requisitos o contraseña
 * actual incorrecta (`errors.currentPassword`); 401 sin sesión (antes de leer el cuerpo); 500 error
 * interno.
 */
export async function POST(request: Request) {
    try {
        const userId = await getSessionUserId();
        if (userId === null) return respond(NO_SESSION, 401);

        const body = await request.json().catch(() => undefined);
        if (body === undefined)
            return respond({ message: 'El cuerpo de la petición no es JSON válido' }, 400);

        const parsed = passwordChangeSchema.safeParse(body);
        if (!parsed.success) {
            return respond(
                {
                    message: 'Datos de la contraseña inválidos',
                    errors: parsed.error.flatten().fieldErrors,
                },
                400,
            );
        }

        const currentHash = await getUserPasswordHash(userId);
        if (currentHash === null) return respond(NO_SESSION, 401);

        const matches = await bcrypt.compare(parsed.data.currentPassword, currentHash);
        if (!matches) {
            return respond(
                {
                    message: 'La contraseña actual no es correcta',
                    errors: { currentPassword: ['La contraseña actual no es correcta'] },
                },
                400,
            );
        }

        await setUserPasswordHash(
            userId,
            await bcrypt.hash(parsed.data.newPassword, BCRYPT_ROUNDS),
        );
        await notifyPasswordChanged(userId);
        return respond({ message: 'Contraseña actualizada' });
    } catch (error) {
        console.error(error);
        return respond({ message: 'Error interno del servidor' }, 500);
    }
}
