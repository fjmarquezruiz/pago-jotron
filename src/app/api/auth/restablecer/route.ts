import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { hashResetToken } from '@/lib/auth/reset-token';
import { consumeResetToken } from '@/lib/db/password-reset';
import { notifyPasswordChanged } from '@/lib/emails/account-emails';
import { resetPasswordSchema } from '@/lib/validations/auth';

/** Rondas de bcrypt: las mismas que el registro (`/api/auth/registro`). */
const BCRYPT_ROUNDS = 10;

/**
 * Guarda la contraseña nueva con el enlace del correo (CU16). 200 cambiada, 400 datos no válidos,
 * 410 el enlace caducó, ya se usó o no existe, 500 error interno.
 */
export async function POST(request: Request) {
    const parsed = resetPasswordSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
        return NextResponse.json({ message: 'Revisa la contraseña nueva' }, { status: 400 });

    try {
        const passwordHash = await bcrypt.hash(parsed.data.password, BCRYPT_ROUNDS);
        const userId = await consumeResetToken(hashResetToken(parsed.data.token), passwordHash);
        if (userId === null)
            return NextResponse.json({ message: 'El enlace ha caducado' }, { status: 410 });

        await notifyPasswordChanged(userId);
        return NextResponse.json({ message: 'Contraseña actualizada' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
    }
}
