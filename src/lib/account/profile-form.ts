import { toBirthDate } from '@/lib/validations/auth';
import { profileSchema, type ProfileInput } from '@/lib/validations/profile';

/**
 * Valores del formulario de Datos personales (Figma: account-personal-data). Todo son textos, tal
 * como los escribe el usuario; la fecha va en los tres desplegables (día `1`-`31`, mes `1`-`12`, año).
 */
export interface ProfileFormValues {
    name: string;
    lastName: string;
    phone: string;
    idCard: string;
    birthDay: string;
    birthMonth: string;
    birthYear: string;
}

/** Campos del formulario que pueden llevar un error. */
export type ProfileFormField = keyof ProfileFormValues;

/** Resultado de validar el formulario: los datos para la API o un mensaje por campo. */
export type ProfileFormResult =
    | { ok: true; data: ProfileInput & { birthDate: string } }
    | { ok: false; errors: Partial<Record<ProfileFormField, string>> };

/** Campo de la API → campo del formulario. La fecha es una sola en la API y su error sale bajo el primer desplegable. */
const FIELD_MAP = {
    name: 'name',
    lastName: 'lastName',
    phone: 'phone',
    idCard: 'idCard',
    birthDate: 'birthDay',
} as const satisfies Record<string, ProfileFormField>;

/**
 * Pasa el `errors` de una respuesta 400 de `PATCH /api/cuenta/perfil` (`{ campo: [mensajes] }`) a
 * errores del formulario: el primer mensaje de cada campo conocido.
 *
 * @param errors - El `errors` de la respuesta (cualquier cosa: se comprueba).
 * @returns Los errores del formulario; vacío si no había ninguno reconocible.
 *
 * @example
 * profileApiErrors({ birthDate: ['La fecha no existe'] }); // { birthDay: 'La fecha no existe' }
 */
export function profileApiErrors(errors: unknown): Partial<Record<ProfileFormField, string>> {
    const result: Partial<Record<ProfileFormField, string>> = {};
    if (typeof errors !== 'object' || errors === null) return result;
    for (const [apiField, formField] of Object.entries(FIELD_MAP)) {
        const messages = (errors as Record<string, unknown>)[apiField];
        if (Array.isArray(messages) && typeof messages[0] === 'string')
            result[formField] = messages[0];
    }
    return result;
}

/**
 * Valida el formulario con el mismo esquema que la API (`profileSchema`), así que no pueden
 * discrepar. Compone la fecha `AAAA-MM-DD` con los tres desplegables; si falta alguno, el error sale
 * en ese desplegable y no se llama al esquema para la fecha.
 *
 * @param values - Lo que hay escrito en el formulario.
 * @returns Los datos listos para `PATCH /api/cuenta/perfil` o los errores por campo.
 *
 * @example
 * validateProfileForm({ name: 'Ana', lastName: 'López', phone: '600 123 456', idCard: '',
 *     birthDay: '3', birthMonth: '9', birthYear: '1990' });
 * // { ok: true, data: { name: 'Ana', …, phone: '600123456', idCard: null, birthDate: '1990-09-03' } }
 */
export function validateProfileForm(values: ProfileFormValues): ProfileFormResult {
    const errors: Partial<Record<ProfileFormField, string>> = {};
    const { birthDay, birthMonth, birthYear } = values;

    if (!birthDay) errors.birthDay = 'Elige el día';
    if (!birthMonth) errors.birthMonth = 'Elige el mes';
    if (!birthYear) errors.birthYear = 'Elige el año';
    const birthDate =
        birthDay && birthMonth && birthYear
            ? toBirthDate(birthDay, birthMonth, birthYear)
            : undefined;

    const parsed = profileSchema.safeParse({
        name: values.name,
        lastName: values.lastName,
        phone: values.phone,
        idCard: values.idCard,
        birthDate,
    });
    if (!parsed.success) {
        for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
            const formField = FIELD_MAP[field as keyof typeof FIELD_MAP];
            if (formField && messages?.[0] && !errors[formField]) errors[formField] = messages[0];
        }
    }
    if (Object.keys(errors).length > 0 || !parsed.success || !birthDate)
        return { ok: false, errors };
    return { ok: true, data: { ...parsed.data, birthDate } };
}

/**
 * Valores iniciales del formulario a partir de la cuenta.
 *
 * @param profile - Nombre, apellidos, teléfono y NIF guardados (los vacíos pueden ser `null`).
 * @param birthDate - Fecha de nacimiento `AAAA-MM-DD`.
 * @returns Los valores, con día y mes sin ceros a la izquierda (como los valores de los desplegables).
 */
export function profileFormDefaults(
    profile: {
        name: string | null;
        lastName: string | null;
        phone: string | null;
        idCard: string | null;
    },
    birthDate: string,
): ProfileFormValues {
    const [year = '', month = '', day = ''] = birthDate.split('-');
    return {
        name: profile.name ?? '',
        lastName: profile.lastName ?? '',
        phone: profile.phone ?? '',
        idCard: profile.idCard ?? '',
        birthDay: day ? String(Number(day)) : '',
        birthMonth: month ? String(Number(month)) : '',
        birthYear: year,
    };
}
