import { profileSchema, type ProfileInput } from '@/lib/validations/profile';

/**
 * Valores del formulario de Datos personales (Figma: account-personal-data). Todo son textos, tal
 * como los escribe el usuario. La fecha de nacimiento no está: no se puede editar (RF2).
 */
export interface ProfileFormValues {
    name: string;
    lastName: string;
    phone: string;
    idCard: string;
}

/** Campos del formulario que pueden llevar un error. */
export type ProfileFormField = keyof ProfileFormValues;

/** Resultado de validar el formulario: los datos para la API o un mensaje por campo. */
export type ProfileFormResult =
    | { ok: true; data: ProfileInput }
    | { ok: false; errors: Partial<Record<ProfileFormField, string>> };

/** Campos editables del perfil. */
const FIELDS: readonly ProfileFormField[] = ['name', 'lastName', 'phone', 'idCard'];

/**
 * Pasa el `errors` de una respuesta 400 de `PATCH /api/cuenta/perfil` (`{ campo: [mensajes] }`) a
 * errores del formulario: el primer mensaje de cada campo conocido.
 *
 * @param errors - El `errors` de la respuesta (cualquier cosa: se comprueba).
 * @returns Los errores del formulario; vacío si no había ninguno reconocible.
 *
 * @example
 * profileApiErrors({ phone: ['Introduce un teléfono español de 9 dígitos'] });
 * // { phone: 'Introduce un teléfono español de 9 dígitos' }
 */
export function profileApiErrors(errors: unknown): Partial<Record<ProfileFormField, string>> {
    const result: Partial<Record<ProfileFormField, string>> = {};
    if (typeof errors !== 'object' || errors === null) return result;
    for (const field of FIELDS) {
        const messages = (errors as Record<string, unknown>)[field];
        if (Array.isArray(messages) && typeof messages[0] === 'string') result[field] = messages[0];
    }
    return result;
}

/**
 * Valida el formulario con el mismo esquema que la API (`profileSchema`), así que no pueden
 * discrepar.
 *
 * @param values - Lo que hay escrito en el formulario.
 * @returns Los datos listos para `PATCH /api/cuenta/perfil` o los errores por campo.
 *
 * @example
 * validateProfileForm({ name: 'Ana', lastName: 'López', phone: '600 123 456', idCard: '' });
 * // { ok: true, data: { name: 'Ana', lastName: 'López', phone: '600123456', idCard: null } }
 */
export function validateProfileForm(values: ProfileFormValues): ProfileFormResult {
    const parsed = profileSchema.safeParse(values);
    if (parsed.success) return { ok: true, data: parsed.data };
    const errors: Partial<Record<ProfileFormField, string>> = {};
    for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if ((FIELDS as readonly string[]).includes(field) && messages?.[0])
            errors[field as ProfileFormField] = messages[0];
    }
    return { ok: false, errors };
}

/**
 * Valores iniciales del formulario a partir de la cuenta.
 *
 * @param profile - Nombre, apellidos, teléfono y NIF guardados (los vacíos pueden ser `null`).
 * @returns Los valores, con `''` donde no hay dato.
 */
export function profileFormDefaults(profile: {
    name: string | null;
    lastName: string | null;
    phone: string | null;
    idCard: string | null;
}): ProfileFormValues {
    return {
        name: profile.name ?? '',
        lastName: profile.lastName ?? '',
        phone: profile.phone ?? '',
        idCard: profile.idCard ?? '',
    };
}

/**
 * Fecha de nacimiento para enseñarla como texto (`3 de septiembre de 1990`).
 *
 * @param birthDate - Fecha `AAAA-MM-DD`.
 * @returns El texto, o la propia cadena si no tiene ese formato.
 */
export function formatBirthDate(birthDate: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
    if (!match) return birthDate;
    const [, year, month, day] = match;
    const months = [
        'enero',
        'febrero',
        'marzo',
        'abril',
        'mayo',
        'junio',
        'julio',
        'agosto',
        'septiembre',
        'octubre',
        'noviembre',
        'diciembre',
    ];
    return `${Number(day)} de ${months[Number(month) - 1]} de ${year}`;
}
