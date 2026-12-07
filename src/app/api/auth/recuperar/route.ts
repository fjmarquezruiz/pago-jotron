import { NextResponse } from 'next/server';
import { generateResetToken, hashResetToken, resetTokenExpiry } from '@/lib/auth/reset-token';
import { clientIp, hashIp, isOverLimit } from '@/lib/contact/rate-limit';
import { registerContactAttempt } from '@/lib/db/contact';
import { replaceResetToken } from '@/lib/db/password-reset';
import { getUserByEmail } from '@/lib/db/queries';
import { sendEmail } from '@/lib/emails/send';
import { passwordResetEmail } from '@/lib/emails/templates';
import { forgotPasswordSchema } from '@/lib/validations/auth';

/** Lo que tarda como mínimo la respuesta: así el tiempo no delata si la cuenta existe. */
const MIN_RESPONSE_MS = 2000;

/** Envía el enlace si la cuenta existe y está activa. Los fallos van al log, no a la respuesta. */
async function sendResetLink(email: string): Promise<void> {
    const user = await getUserByEmail(email);
    if (!user || !user.isActive) return;

    // La base del enlace sale del entorno, nunca de la cabecera `Host` de la petición.
    const baseUrl = process.env.NEXTAUTH_URL?.trim();
    if (!baseUrl) {
        console.error('[recuperar] Falta NEXTAUTH_URL en el entorno');
        return;
    }
    const token = generateResetToken();
    await replaceResetToken(user.id, hashResetToken(token), resetTokenExpiry());
    const url = new URL(`/auth/restablecer?token=${token}`, baseUrl).toString();
    await sendEmail({ to: email, ...passwordResetEmail(url) });
}

/**
 * Pide el enlace de recuperación de contraseña (CU16). Responde 200 exista o no la cuenta. 400 correo
 * no válido, 429 demasiadas peticiones desde la misma IP, 500 error interno.
 */
export async function POST(request: Request) {
    const parsed = forgotPasswordSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
        return NextResponse.json({ message: 'Introduce un correo válido' }, { status: 400 });

    try {
        // Comparte tabla y cupo con el formulario de contacto, con una huella distinta.
        const ipHash = hashIp(
            `recuperar:${clientIp(request.headers)}`,
            process.env.NEXTAUTH_SECRET ?? '',
        );
        if (isOverLimit(await registerContactAttempt(ipHash)))
            return NextResponse.json(
                { message: 'Has pedido demasiados enlaces. Prueba dentro de una hora.' },
                { status: 429 },
            );

        await Promise.all([
            sendResetLink(parsed.data.email),
            new Promise((resolve) => setTimeout(resolve, MIN_RESPONSE_MS)),
        ]);
        return NextResponse.json({ message: 'Revisa tu correo' });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { message: 'No hemos podido enviar el enlace. Inténtalo de nuevo más tarde.' },
            { status: 500 },
        );
    }
}
