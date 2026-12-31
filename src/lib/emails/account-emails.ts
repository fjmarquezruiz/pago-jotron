import { db } from '@/db';
import { getUserEmail } from '@/lib/db/account';
import { sendEmail, type EmailContent } from './send';
import { accessChangedEmail, passwordChangedEmail, type AccessNotice } from './templates';

/** Dominio que `anonymizeUser` pone a las cuentas eliminadas: ahí no hay nadie a quien escribir. */
const DELETED_ACCOUNT_SUFFIX = '@invalid';

/** Escribe al titular de una cuenta. No lanza: lo que se avisa ya está guardado en la BD. */
async function notifyAccount(userId: number, content: EmailContent): Promise<void> {
    try {
        const email = await getUserEmail(db, userId);
        if (email === null || email.endsWith(DELETED_ACCOUNT_SUFFIX)) return;
        await sendEmail({ to: email, ...content });
    } catch (error) {
        console.error(`[correo] Fallo enviando «${content.subject}» a la cuenta ${userId}`, error);
    }
}

/** Avisa al titular de que la contraseña de su cuenta ha cambiado. */
export const notifyPasswordChanged = (userId: number) =>
    notifyAccount(userId, passwordChangedEmail());

/** Avisa al titular de que Administración ha cambiado su rol o el estado de su cuenta. */
export const notifyAccessChanged = (userId: number, notice: AccessNotice) =>
    notifyAccount(userId, accessChangedEmail(notice));
