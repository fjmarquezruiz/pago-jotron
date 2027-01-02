import '@/lib/validations/locale';
import { z } from 'zod';
import { phoneSchema, requiredText } from '@/lib/validations/address';

/** Máximo de caracteres del mensaje del formulario de contacto. */
export const CONTACT_MESSAGE_MAX = 2000;

/**
 * Formulario de contacto (RF11): lo comparten el navegador y `POST /api/contacto`. El teléfono es
 * opcional; si se escribe, tiene que ser español. El asunto es de una línea (va al del correo).
 */
export const contactSchema = z.object({
    name: requiredText('El nombre', 100),
    email: z
        .string()
        .trim()
        .max(100, 'El correo admite como mucho 100 caracteres')
        .email('Introduce un correo válido'),
    phone: z
        .string()
        .trim()
        .refine(
            (value) => value === '' || phoneSchema.safeParse(value).success,
            'Introduce un teléfono español de 9 dígitos',
        ),
    subject: requiredText('El asunto', 100).regex(/^[^\r\n]*$/, 'El asunto va en una sola línea'),
    message: requiredText('El mensaje', CONTACT_MESSAGE_MAX),
});

/** Campos del formulario de contacto. */
export type ContactValues = z.infer<typeof contactSchema>;
