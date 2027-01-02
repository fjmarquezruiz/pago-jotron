import '@/lib/validations/locale';
import { z } from 'zod';
import { isAdult, isRealDate } from '@/lib/auth/age';
import { newPasswordSchema } from '@/lib/validations/password';

/** Aviso para menores de edad. */
const ADULT_MESSAGE = 'Tienes que ser mayor de edad (18 años o más) para registrarte';

/** Fecha `AAAA-MM-DD` que existe en el calendario. No comprueba la edad. */
export const birthDateSchema = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (AAAA-MM-DD)')
    .refine((v) => isRealDate(v), 'La fecha no existe');

/** Datos del formulario de registro; compartido por el formulario y la API (RF2). */
export const registerSchema = z.object({
    email: z.string().trim().toLowerCase().email('Introduce un correo válido'),
    password: newPasswordSchema,
    birthDate: birthDateSchema.refine((v) => isAdult(v), ADULT_MESSAGE),
    acceptPrivacy: z.boolean().refine((v) => v === true, 'Debes aceptar la política de privacidad'),
});

/** Datos de registro que recibe el API. */
export type RegisterInput = z.infer<typeof registerSchema>;

/** Día, mes y año de los tres desplegables de fecha de nacimiento. */
const birthPartsShape = {
    birthDay: z.string().min(1, 'Elige el día'),
    birthMonth: z.string().min(1, 'Elige el mes'),
    birthYear: z.string().min(1, 'Elige el año'),
};

/** Fecha de nacimiento por partes. */
type BirthParts = { birthDay: string; birthMonth: string; birthYear: string };

/**
 * Valida la fecha formada por los tres desplegables y marca el error en el campo que toca:
 * la fecha que no existe en `birthDay` y, si `requireAdult`, la minoría de edad en `birthYear`.
 * No hace nada mientras falte alguno de los tres.
 */
function checkBirthParts(data: BirthParts, ctx: z.RefinementCtx, requireAdult: boolean) {
    if (!data.birthDay || !data.birthMonth || !data.birthYear) return;
    const birthDate = toBirthDate(data.birthDay, data.birthMonth, data.birthYear);
    if (!isRealDate(birthDate)) {
        ctx.addIssue({ code: 'custom', path: ['birthDay'], message: 'La fecha no existe' });
    } else if (requireAdult && !isAdult(birthDate)) {
        ctx.addIssue({ code: 'custom', path: ['birthYear'], message: ADULT_MESSAGE });
    }
}

/**
 * Datos del formulario de registro en pantalla: repite la contraseña y separa la fecha
 * de nacimiento en día, mes y año (los tres desplegables). Se convierte a `RegisterInput`
 * antes de llamar a la API.
 */
export const registerFormSchema = z
    .object({
        email: registerSchema.shape.email,
        password: registerSchema.shape.password,
        confirmPassword: z.string().min(1, 'Repite tu contraseña'),
        ...birthPartsShape,
        acceptPrivacy: registerSchema.shape.acceptPrivacy,
    })
    .superRefine((data, ctx) => {
        if (data.confirmPassword && data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: 'custom',
                path: ['confirmPassword'],
                message: 'Las contraseñas no coinciden',
            });
        }
        checkBirthParts(data, ctx, true);
    });

/** Campos del formulario de registro. */
export type RegisterFormInput = z.infer<typeof registerFormSchema>;

/** Compone la fecha `AAAA-MM-DD` que espera la API a partir de los tres desplegables. */
export function toBirthDate(day: string, month: string, year: string): string {
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/**
 * Formulario de la verificación de edad: solo los tres desplegables. Comprueba que la fecha
 * exista; que sea mayor de edad no es un error de campo, lo decide la pantalla (mensaje de menores).
 */
export const ageGateFormSchema = z
    .object(birthPartsShape)
    .superRefine((data, ctx) => checkBirthParts(data, ctx, false));

/** Campos de la verificación de edad. */
export type AgeGateFormInput = z.infer<typeof ageGateFormSchema>;

/** Cuerpo de `POST /api/verificar-edad` (RNF3): solo la fecha, que no se guarda. */
export const ageGateSchema = z.object({ birthDate: birthDateSchema });

/** Datos del formulario de login (RF2). */
export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email('Introduce un correo válido'),
    password: z.string().min(1, 'Introduce tu contraseña'),
});

/** Campos del inicio de sesión. */
export type LoginInput = z.infer<typeof loginSchema>;

/** Petición del enlace de recuperación (CU16): formulario y `POST /api/auth/recuperar`. */
export const forgotPasswordSchema = z.object({ email: loginSchema.shape.email });

/** Campos para recuperar la contraseña. */
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

/** Cuerpo de `POST /api/auth/restablecer`: el token del enlace y la contraseña nueva. */
export const resetPasswordSchema = z.object({
    token: z.string().min(1),
    password: newPasswordSchema,
});

/** Formulario de la contraseña nueva: los mismos requisitos que el registro, y repetida. */
export const resetPasswordFormSchema = z
    .object({
        password: newPasswordSchema,
        confirmPassword: z.string().min(1, 'Repite tu contraseña'),
    })
    .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
        path: ['confirmPassword'],
        message: 'Las contraseñas no coinciden',
    });

/** Campos para poner la contraseña nueva. */
export type ResetPasswordFormInput = z.infer<typeof resetPasswordFormSchema>;
