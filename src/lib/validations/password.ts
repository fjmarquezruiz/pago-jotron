import '@/lib/validations/locale';
import { z } from 'zod';

/** Un requisito de la contraseña nueva: lo que se lista en el formulario y lo que valida el esquema. */
export interface PasswordRequirement {
    /** Identificador estable (clave de lista y de test). */
    id: 'length' | 'upper' | 'lower' | 'number' | 'special';
    /** Texto que ve la persona (Figma: Requisitos de contraseña). */
    label: string;
    /** Mensaje de error cuando no se cumple. */
    message: string;
    /** `true` si la contraseña lo cumple. */
    test: (password: string) => boolean;
}

/**
 * Requisitos de la contraseña nueva, en el orden del diseño (Figma: Requisitos de contraseña). Los
 * usan el esquema (`passwordChangeSchema`) y los chips del formulario, así que no pueden discrepar.
 * El carácter especial es cualquiera que no sea letra ni cifra.
 */
export const PASSWORD_REQUIREMENTS: readonly PasswordRequirement[] = [
    {
        id: 'length',
        label: 'Al menos 8 caracteres',
        message: 'La contraseña debe tener al menos 8 caracteres',
        test: (password) => password.length >= 8,
    },
    {
        id: 'upper',
        label: 'Una letra mayúscula',
        message: 'Debe contener al menos una letra mayúscula',
        test: (password) => /[A-Z]/.test(password),
    },
    {
        id: 'lower',
        label: 'Una letra minúscula',
        message: 'Debe contener al menos una letra minúscula',
        test: (password) => /[a-z]/.test(password),
    },
    {
        id: 'number',
        label: 'Un número',
        message: 'Debe contener al menos un número',
        test: (password) => /[0-9]/.test(password),
    },
    {
        id: 'special',
        label: 'Un carácter especial (!@#$...)',
        message: 'Debe contener al menos un carácter especial',
        test: (password) => /[^A-Za-z0-9]/.test(password),
    },
];

/** Contraseña nueva: cumple todos los requisitos de `PASSWORD_REQUIREMENTS`. */
const newPasswordSchema = PASSWORD_REQUIREMENTS.reduce<z.ZodType<string>>(
    (schema, requirement) => schema.refine(requirement.test, requirement.message),
    z.string('La contraseña nueva es obligatoria'),
);

/**
 * Cuerpo de `POST /api/cuenta/contrasena`: la contraseña actual (se comprueba en el servidor) y la
 * nueva. Lo que sobra se ignora.
 */
export const passwordChangeSchema = z.object({
    currentPassword: z
        .string('Introduce tu contraseña actual')
        .min(1, 'Introduce tu contraseña actual'),
    newPassword: newPasswordSchema,
});

export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
