import { provinceFromPostalCode } from '@/lib/geo/provinces';
import type { UserAddress } from '@/lib/db/queries';
import { apiFieldErrors } from '@/lib/checkout/datos';
import {
    addressFormSchema,
    DATOS_FORM_DEFAULTS,
    type DatosFormErrors,
    type DatosFormValues,
} from '@/lib/validations/checkout-form';
import type { AddressInput } from '@/lib/validations/address';
import { addressesResponseSchema } from '@/lib/validations/checkout-state';

/** Campos de la dirección en el formulario (los de `DatosFormValues` que no son de contacto). */
export type AddressFormValues = Pick<
    DatosFormValues,
    | 'streetType'
    | 'streetName'
    | 'number'
    | 'floor'
    | 'postalCode'
    | 'city'
    | 'province'
    | 'country'
    | 'addressPhone'
    | 'addressType'
>;

/** Valores de una dirección nueva: todo vacío, España y Envío (Figma: radio marcado). */
export const ADDRESS_FORM_DEFAULTS: AddressFormValues = {
    streetType: 'Calle',
    streetName: '',
    number: '',
    floor: '',
    postalCode: '',
    city: '',
    province: '',
    country: DATOS_FORM_DEFAULTS.country,
    addressPhone: '',
    addressType: 'Envío',
};

/** Campo de `POST /api/cuenta/direcciones` → campo del formulario (la API llama `phone` al teléfono). */
export const ADDRESS_API_FIELDS = {
    streetType: 'streetType',
    streetName: 'streetName',
    number: 'number',
    floor: 'floor',
    postalCode: 'postalCode',
    city: 'city',
    country: 'country',
    phone: 'addressPhone',
    addressType: 'addressType',
} as const satisfies Readonly<Record<string, keyof DatosFormValues>>;

/**
 * Valores del formulario a partir de una dirección guardada, para editarla.
 *
 * @param address - La dirección vigente.
 * @returns Los valores iniciales del formulario.
 *
 * @example
 * addressToFormValues(address).streetName; // 'de Alcalá'
 */
export function addressToFormValues(address: UserAddress): AddressFormValues {
    return {
        streetType: address.streetType,
        streetName: address.streetName,
        number: address.number,
        floor: address.floor ?? '',
        postalCode: address.postalCode,
        city: address.city,
        province: address.province,
        country: address.country,
        addressPhone: address.phone,
        addressType: address.addressType,
    };
}

/**
 * Valida los campos de la dirección con el mismo esquema del checkout (`addressFormSchema`).
 *
 * @param values - Lo escrito en el formulario.
 * @returns La dirección validada o un mensaje por campo (el primero de cada uno).
 */
export function validateAddressForm(
    values: AddressFormValues,
):
    | { success: true; address: ReturnType<typeof addressFormSchema.parse> }
    | { success: false; errors: DatosFormErrors } {
    const parsed = addressFormSchema.safeParse(values);
    if (parsed.success) return { success: true, address: parsed.data };
    const errors: DatosFormErrors = {};
    for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === 'string' && !(field in errors))
            errors[field as keyof DatosFormValues] = issue.message;
    }
    return { success: false, errors };
}

/** Cuerpo de `POST /api/cuenta/direcciones`: la dirección y, al editar, la que sustituye. */
export type SaveAddressBody = Omit<AddressInput, 'province'> & { replaces?: number };

/**
 * Cuerpo de la petición. El destinatario no es un campo del diseño: al editar se conserva el de la
 * dirección y al crear sale del nombre y apellidos de la cuenta.
 *
 * @param address - La dirección validada (`validateAddressForm`).
 * @param recipientName - Nombre y apellidos de quien recibe.
 * @param replaces - Id de la dirección que se edita.
 * @returns El cuerpo; la provincia no va, la API la deduce del código postal.
 */
export function toSaveAddressBody(
    address: Extract<ReturnType<typeof validateAddressForm>, { success: true }>['address'],
    recipientName: string,
    replaces?: number,
): SaveAddressBody {
    const { addressPhone, floor, ...rest } = address;
    return {
        ...rest,
        recipientName,
        phone: addressPhone,
        floor: floor || null,
        ...(replaces === undefined ? {} : { replaces }),
    };
}

/**
 * Provincia que sale del código postal, o cadena vacía si aún no es válido.
 *
 * @example
 * provinceForPostalCode('29005'); // 'Málaga'
 */
export function provinceForPostalCode(postalCode: string): string {
    return /^\d{5}$/.test(postalCode.trim())
        ? (provinceFromPostalCode(postalCode.trim()) ?? '')
        : '';
}

/** Resultado de guardar o eliminar una dirección. */
export type AddressRequestOutcome =
    /** 2xx. Al crear o editar, `address` es la dirección creada (`201 { address }`); si no se pudo leer, no viene. */
    | { kind: 'ok'; address?: UserAddress }
    /** 400: errores por campo del formulario (puede venir vacío con un mensaje general). */
    | { kind: 'invalid'; errors: DatosFormErrors }
    /** 401: la sesión ha caducado. */
    | { kind: 'unauthorized' }
    /** 404: la dirección ya no existe (otra pestaña la cambió o la eliminó). */
    | { kind: 'missing' }
    /** Cualquier otro fallo (sin red, 500). */
    | { kind: 'error' };

/** Traduce la respuesta de la API al resultado que entiende la interfaz. */
async function toOutcome(response: Response): Promise<AddressRequestOutcome> {
    if (response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const parsed = addressesResponseSchema.safeParse({
            addresses: [(body as { address?: unknown } | null)?.address],
        });
        return parsed.success ? { kind: 'ok', address: parsed.data.addresses[0] } : { kind: 'ok' };
    }
    if (response.status === 401) return { kind: 'unauthorized' };
    if (response.status === 404) return { kind: 'missing' };
    if (response.status === 400) {
        const body = (await response.json().catch(() => null)) as { errors?: unknown } | null;
        return { kind: 'invalid', errors: apiFieldErrors(body?.errors, ADDRESS_API_FIELDS) };
    }
    return { kind: 'error' };
}

/**
 * Crea una dirección o, con `replaces`, sustituye a otra (`POST /api/cuenta/direcciones`).
 *
 * @param body - El cuerpo (`toSaveAddressBody`).
 * @param request - `fetch` (inyectable para las pruebas).
 * @returns El resultado, sin lanzar nunca.
 */
export async function saveAddressRequest(
    body: SaveAddressBody,
    request: typeof fetch = fetch,
): Promise<AddressRequestOutcome> {
    try {
        return await toOutcome(
            await request('/api/cuenta/direcciones', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            }),
        );
    } catch {
        return { kind: 'error' };
    }
}

/**
 * Elimina una dirección (`DELETE /api/cuenta/direcciones/[id]`, baja lógica).
 *
 * @param id - `addresses.address_id`.
 * @param request - `fetch` (inyectable para las pruebas).
 * @returns El resultado, sin lanzar nunca.
 */
export async function deleteAddressRequest(
    id: number,
    request: typeof fetch = fetch,
): Promise<AddressRequestOutcome> {
    try {
        return await toOutcome(
            await request(`/api/cuenta/direcciones/${id}`, { method: 'DELETE' }),
        );
    } catch {
        return { kind: 'error' };
    }
}
