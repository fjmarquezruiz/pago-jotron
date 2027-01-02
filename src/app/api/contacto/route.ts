import { NextResponse } from 'next/server';
import { clientIp, hashIp, isOverLimit } from '@/lib/contact/rate-limit';
import { registerContactAttempt } from '@/lib/db/contact';
import { sendEmail } from '@/lib/emails/send';
import { contactEmail } from '@/lib/emails/templates';
import { contactSchema } from '@/lib/validations/contact';

/** Mensaje que ve el usuario si no se puede enviar el formulario de contacto. */
const SEND_ERROR = 'No hemos podido enviar tu mensaje. Inténtalo de nuevo más tarde.';

/**
 * Envía el formulario de contacto al buzón `CONTACT_TO` (RF11). 200 enviado, 400 datos no válidos,
 * 429 demasiados envíos, 502 el correo no sale.
 */
export async function POST(request: Request) {
    const parsed = contactSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
        return NextResponse.json({ message: 'Revisa los datos del formulario' }, { status: 400 });

    try {
        const ipHash = hashIp(clientIp(request.headers), process.env.NEXTAUTH_SECRET ?? '');
        if (isOverLimit(await registerContactAttempt(ipHash)))
            return NextResponse.json(
                { message: 'Has enviado demasiados mensajes. Prueba dentro de una hora.' },
                { status: 429 },
            );

        const to = process.env.CONTACT_TO?.trim();
        if (!to) console.error('[contacto] Falta CONTACT_TO en el entorno');
        if (!to || !(await sendEmail({ to, ...contactEmail(parsed.data) })))
            return NextResponse.json({ message: SEND_ERROR }, { status: 502 });

        return NextResponse.json({ message: 'Mensaje enviado' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: SEND_ERROR }, { status: 500 });
    }
}
