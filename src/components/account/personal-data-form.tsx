'use client';

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { PHONE_PREFIX_WIDTH, SPAIN_PREFIX } from '@/components/shop/contact-form';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldControl,
    FieldDescription,
    FieldLabel,
    FieldMessage,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/phone-input';
import { toast } from '@/components/ui/toast';
import {
    profileApiErrors,
    formatBirthDate,
    profileFormDefaults,
    validateProfileForm,
    type ProfileFormField,
    type ProfileFormValues,
} from '@/lib/account/profile-form';

/** Etiqueta de los campos (Figma: FormLabel): `muted-foreground` y el indicador "Opcional" a la derecha. */
const labelClassName = 'w-full text-muted-foreground [&>span]:ml-auto';

/** Función vacía para las props que no hacen nada. */
function noop() {}

/** Propiedades de `PersonalDataForm`. */
interface PersonalDataFormProps {
    /** Correo de la cuenta: se enseña, pero no se puede cambiar. */
    email: string;
    /** Fecha de nacimiento (`AAAA-MM-DD`): se enseña, pero no se puede cambiar (RF2). */
    birthDate: string;
    /** Lo que hay guardado, para rellenar el formulario. */
    defaults: ProfileFormValues;
}

/**
 * Bloque "Datos personales" (Figma: account-personal-data, `PageHeader` + `Frame` de campos):
 * título con Cancelar y Guardar cambios, y la rejilla de seis columnas con nombre, apellidos, correo,
 * CIF/NIF, teléfono y fecha de nacimiento. Se valida con el esquema de la API (`validateProfileForm`)
 * y se guarda con `PATCH /api/cuenta/perfil`.
 *
 * - **Correo**: deshabilitado; el identificador de acceso no cambia.
 * - **Teléfono**: obligatorio (Figma lo marca "Opcional", pero la API lo exige), sin indicador.
 * - **Fecha de nacimiento**: solo lectura; la edad se verifica al registrarse (RF2).
 * - **Cancelar**: vuelve a lo último guardado.
 *
 * @example
 * <PersonalDataForm email="juan@ejemplo.com" birthDate="1990-09-03" defaults={profileFormDefaults(profile)} />
 */
export function PersonalDataForm({ email, birthDate, defaults }: PersonalDataFormProps) {
    const router = useRouter();
    const saved = useRef(defaults);
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ProfileFormValues>({ defaultValues: defaults });

    /** Pinta los errores en sus campos. */
    function showErrors(fieldErrors: Partial<Record<ProfileFormField, string>>) {
        for (const [field, message] of Object.entries(fieldErrors))
            setError(field as ProfileFormField, { message });
    }

    /** Valida y guarda los datos personales. */
    async function onSubmit(values: ProfileFormValues) {
        const result = validateProfileForm(values);
        if (!result.ok) {
            showErrors(result.errors);
            return;
        }
        let response: Response;
        try {
            response = await fetch('/api/cuenta/perfil', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result.data),
            });
        } catch {
            toast.error('No se ha podido conectar con el servidor. Inténtalo de nuevo.');
            return;
        }
        const body = (await response.json().catch(() => null)) as {
            message?: string;
            errors?: unknown;
            profile?: {
                name: string;
                lastName: string;
                phone: string | null;
                idCard: string | null;
            };
        } | null;

        if (response.status === 409) {
            setError('idCard', { message: body?.message ?? 'Ese NIF ya está registrado' });
            return;
        }
        if (response.status === 400) {
            const fieldErrors = profileApiErrors(body?.errors);
            if (Object.keys(fieldErrors).length > 0) {
                showErrors(fieldErrors);
                return;
            }
        }
        if (!response.ok || !body?.profile) {
            toast.error(body?.message ?? 'No se han podido guardar los datos. Inténtalo de nuevo.');
            return;
        }
        // Lo guardado pasa a ser el estado al que vuelve "Cancelar".
        saved.current = profileFormDefaults(body.profile);
        reset(saved.current);
        toast.success('Datos guardados');
        router.refresh();
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-label="Datos personales"
            className="flex w-full flex-col gap-8"
        >
            <div className="flex flex-wrap items-start justify-between gap-6">
                <h1 className="flex min-h-10 min-w-0 flex-1 items-center text-2xl font-medium">
                    Datos personales
                </h1>
                <div className="flex items-center justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => reset(saved.current)}>
                        Cancelar
                    </Button>
                    <Button type="submit" loading={isSubmitting}>
                        Guardar cambios
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-6">
                <Field invalid={!!errors.name} className="md:col-span-2">
                    <FieldLabel className={labelClassName}>Nombre</FieldLabel>
                    <FieldControl>
                        <Input autoComplete="given-name" {...register('name')} />
                    </FieldControl>
                    <FieldMessage>{errors.name?.message}</FieldMessage>
                </Field>

                <Field invalid={!!errors.lastName} className="md:col-span-2">
                    <FieldLabel className={labelClassName}>Apellidos</FieldLabel>
                    <FieldControl>
                        <Input autoComplete="family-name" {...register('lastName')} />
                    </FieldControl>
                    <FieldMessage>{errors.lastName?.message}</FieldMessage>
                </Field>

                <Field disabled className="md:col-span-4 md:col-start-1">
                    <FieldLabel className={labelClassName}>Correo electrónico</FieldLabel>
                    <FieldControl>
                        <Input type="email" autoComplete="email" value={email} disabled readOnly />
                    </FieldControl>
                </Field>

                <Field invalid={!!errors.idCard} className="md:col-span-2">
                    <FieldLabel indicator="optional" className={labelClassName}>
                        CIF/NIF
                    </FieldLabel>
                    <FieldControl>
                        <Input autoComplete="off" {...register('idCard')} />
                    </FieldControl>
                    <FieldDescription>Solo si quieres factura completa.</FieldDescription>
                    <FieldMessage>{errors.idCard?.message}</FieldMessage>
                </Field>

                <Field invalid={!!errors.phone} className="md:col-span-2 md:col-start-1">
                    <FieldLabel className={labelClassName}>Teléfono</FieldLabel>
                    <FieldControl>
                        <PhoneInput
                            prefix="+34"
                            onPrefixChange={noop}
                            prefixes={SPAIN_PREFIX}
                            className={PHONE_PREFIX_WIDTH}
                            placeholder="000-000-000"
                            {...register('phone')}
                        />
                    </FieldControl>
                    <FieldMessage>{errors.phone?.message}</FieldMessage>
                </Field>

                <Field disabled className="md:col-span-2">
                    <FieldLabel className={labelClassName}>Fecha de nacimiento</FieldLabel>
                    <FieldControl>
                        <Input value={formatBirthDate(birthDate)} disabled readOnly />
                    </FieldControl>
                </Field>
            </div>
        </form>
    );
}
