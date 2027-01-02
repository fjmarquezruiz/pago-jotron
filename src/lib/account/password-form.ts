import { passwordChangeSchema, PASSWORD_REQUIREMENTS } from '@/lib/validations/password';

/** Valores del formulario de Cambiar contraseña (Figma: account-personal-data). */
export interface PasswordFormValues {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

/** Campos del formulario de contraseña. */
export type PasswordFormField = keyof PasswordFormValues;

/** Resultado de validar el formulario de contraseña. */
export type PasswordFormResult =
    | { ok: true; data: { currentPassword: string; newPassword: string } }
    | { ok: false; errors: Partial<Record<PasswordFormField, string>> };

/**
 * Qué requisitos cumple una contraseña, en el orden del diseño: los chips de "Requisitos de
 * contraseña" se marcan con esto mientras se escribe.
 *
 * @param password - La contraseña nueva tal como está escrita.
 * @returns Cada requisito con `met`.
 *
 * @example
 * passwordChecks('abc').find((r) => r.id === 'lower')?.met; // true
 */
export function passwordChecks(password: string) {
    return PASSWORD_REQUIREMENTS.map(({ id, label, test }) => ({ id, label, met: test(password) }));
}

/**
 * Valida el formulario con el mismo esquema que la API (`passwordChangeSchema`) y exige que la
 * repetición coincida (eso solo existe en el formulario: no se envía).
 *
 * @param values - Lo que hay escrito.
 * @returns Los datos para `POST /api/cuenta/contrasena` o el primer error de cada campo.
 *
 * @example
 * validatePasswordForm({ currentPassword: 'x', newPassword: 'Abcdef1!', confirmPassword: 'Abcdef1!' }).ok; // true
 */
export function validatePasswordForm(values: PasswordFormValues): PasswordFormResult {
    const errors: Partial<Record<PasswordFormField, string>> = {};
    const parsed = passwordChangeSchema.safeParse({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
    });
    if (!parsed.success) {
        const fieldErrors = parsed.error.flatten().fieldErrors;
        if (fieldErrors.currentPassword?.[0])
            errors.currentPassword = fieldErrors.currentPassword[0];
        if (fieldErrors.newPassword?.[0]) errors.newPassword = fieldErrors.newPassword[0];
    }
    if (!values.confirmPassword) errors.confirmPassword = 'Repite la contraseña nueva';
    else if (values.confirmPassword !== values.newPassword)
        errors.confirmPassword = 'Las contraseñas no coinciden';

    if (Object.keys(errors).length > 0 || !parsed.success) return { ok: false, errors };
    return { ok: true, data: parsed.data };
}
