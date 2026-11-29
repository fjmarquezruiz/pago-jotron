'use client';

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { BirthDateSelects } from '@/components/auth/birth-date-selects';
import { PHONE_PREFIX_WIDTH, SPAIN_PREFIX } from '@/components/shop/contact-form';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldControl,
    FieldDescription,
    FieldLabel,
    FieldMessage,
} from '@/components/ui/field';
import { Fieldset } from '@/components/ui/fieldset';
import { Input } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/phone-input';
import { toast } from '@/components/ui/toast';
import {
    profileApiErrors,
    profileFormDefaults,
    validateProfileForm,
    type ProfileFormField,
    type ProfileFormValues,
} from '@/lib/account/profile-form';

/** Etiqueta de los campos (Figma: FormLabel): `muted-foreground` y el indicador "Opcional" a la derecha. */
const labelClassName = 'w-full text-muted-foreground [&>span]:ml-auto';

function noop() {}

interface PersonalDataFormProps {
    /** Correo de la cuenta: se enseña, pero no se puede cambiar. */
    email: string;
    /** Lo que hay guardado, para rellenar el formulario. */
    defaults: ProfileFormValues;
}

/**
 * Bloque "Datos personales" (Figma: account-personal-data, `PageHeader` + `Frame` de campos):
 * título con Cancelar y Guardar, y la rejilla de seis columnas con nombre, apellidos, correo,
 * CIF/NIF, teléfono y fecha de nacimiento. Se valida con el esquema de la API (`validateProfileForm`)
 * y se guarda con `PATCH /api/cuenta/perfil`.
 *
 * - **Correo**: deshabilitado; el identificador de acceso no cambia.
 * - **Teléfono**: obligatorio (Figma lo marca "Opcional", pero la API lo exige), sin indicador.
 * - **Fecha de nacimiento**: editable, con la misma regla de mayoría de edad del registro.
 * - **Cancelar**: vuelve a lo último guardado.
 *
 * @example
 * <PersonalDataForm email="juan@ejemplo.com" defaults={profileFormDefaults(profile, '1990-09-03')} />
 */
export function PersonalDataForm({ email, defaults }: PersonalDataFormProps) {
    const router = useRouter();
    const saved = useRef(defaults);
    const {
        register,
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ProfileFormValues>({ defaultValues: defaults });

    const birthError = errors.birthDay ?? errors.birthMonth ?? errors.birthYear;

    function showErrors(fieldErrors: Partial<Record<ProfileFormField, string>>) {
        for (const [field, message] of Object.entries(fieldErrors))
            setError(field as ProfileFormField, { message });
    }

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
        saved.current = profileFormDefaults(body.profile, result.data.birthDate);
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
                        Guardar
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

                <Fieldset
                    legend="Fecha de nacimiento"
                    invalid={!!birthError}
                    helper={birthError?.message}
                    className="min-w-0 gap-gap-xs md:col-span-2 [&_legend]:text-muted-foreground [&_button]:px-inset-sm"
                >
                    <BirthDateSelects control={control} />
                </Fieldset>
            </div>
        </form>
    );
}
