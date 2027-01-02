'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Dot } from 'lucide-react';
import { PasswordInput } from '@/components/auth/password-input';
import { Button } from '@/components/ui/button';
import { Field, FieldControl, FieldLabel, FieldMessage } from '@/components/ui/field';
import { Tag } from '@/components/ui/tag';
import { toast } from '@/components/ui/toast';
import {
    passwordChecks,
    validatePasswordForm,
    type PasswordFormField,
    type PasswordFormValues,
} from '@/lib/account/password-form';

/** Formulario de contraseña vacío. */
const EMPTY: PasswordFormValues = { currentPassword: '', newPassword: '', confirmPassword: '' };

/** Clases de las etiquetas del formulario. */
const labelClassName = 'w-full text-muted-foreground';

/**
 * Bloque "Cambiar contraseña" (Figma: account-personal-data): contraseña actual, nueva y su
 * repetición, los requisitos como chips y Cancelar / Actualizar contraseña. Se valida con el esquema de la API
 * (`validatePasswordForm`) y se guarda con `POST /api/cuenta/contrasena`.
 *
 * - **Contraseña actual**: el diseño no la trae; se pide igualmente (decisión del cliente) y la
 *   comprueba el servidor.
 * - **Requisitos**: los chips pasan a `success` según se cumplen (`passwordChecks`).
 * - **Cerrado por defecto**: solo se ve el título y el botón "Cambiar contraseña", que abre el
 *   formulario (el diseño solo trae el estado abierto; el cerrado sigue el patrón de las secciones
 *   vecinas). Así no se confunde con el "Guardar cambios" de Datos personales.
 * - **Cancelar**: vacía el formulario y lo cierra. Al actualizar la contraseña también se cierra.
 *
 * @example
 * <PasswordForm />
 */
export function PasswordForm() {
    const [open, setOpen] = useState(false);
    const {
        register,
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<PasswordFormValues>({ defaultValues: EMPTY });
    const newPassword = useWatch({ control, name: 'newPassword' });

    /** Valida y envía el cambio de contraseña. */
    async function onSubmit(values: PasswordFormValues) {
        const result = validatePasswordForm(values);
        if (!result.ok) {
            for (const [field, message] of Object.entries(result.errors))
                setError(field as PasswordFormField, { message });
            return;
        }
        let response: Response;
        try {
            response = await fetch('/api/cuenta/contrasena', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result.data),
            });
        } catch {
            toast.error('No se ha podido conectar con el servidor. Inténtalo de nuevo.');
            return;
        }
        const body = (await response.json().catch(() => null)) as {
            message?: string;
            errors?: Partial<Record<'currentPassword' | 'newPassword', string[]>>;
        } | null;

        if (response.status === 400 && body?.errors) {
            const { currentPassword, newPassword: next } = body.errors;
            if (currentPassword?.[0]) setError('currentPassword', { message: currentPassword[0] });
            if (next?.[0]) setError('newPassword', { message: next[0] });
            if (currentPassword?.[0] || next?.[0]) return;
        }
        if (!response.ok) {
            toast.error(
                body?.message ?? 'No se ha podido cambiar la contraseña. Inténtalo de nuevo.',
            );
            return;
        }
        reset(EMPTY);
        setOpen(false);
        toast.success('Contraseña actualizada');
    }

    /** Limpia el formulario y lo cierra. */
    function close() {
        reset(EMPTY);
        setOpen(false);
    }

    if (!open) {
        return (
            <section
                aria-labelledby="password-form-title"
                className="flex w-full flex-wrap items-start justify-between gap-6"
            >
                <h2
                    id="password-form-title"
                    className="flex min-h-10 min-w-0 flex-1 items-center text-2xl font-medium"
                >
                    Contraseña
                </h2>
                <Button type="button" variant="outline" onClick={() => setOpen(true)}>
                    Cambiar contraseña
                </Button>
            </section>
        );
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-labelledby="password-form-title"
            className="flex w-full flex-col gap-8"
        >
            <h2
                id="password-form-title"
                className="flex min-h-10 items-center text-2xl font-medium"
            >
                Cambiar contraseña
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Field invalid={!!errors.currentPassword}>
                    <FieldLabel className={labelClassName}>Contraseña actual</FieldLabel>
                    <FieldControl>
                        <PasswordInput
                            autoComplete="current-password"
                            {...register('currentPassword')}
                        />
                    </FieldControl>
                    <FieldMessage>{errors.currentPassword?.message}</FieldMessage>
                </Field>

                <Field invalid={!!errors.newPassword} className="md:col-start-1">
                    <FieldLabel className={labelClassName}>Nueva contraseña</FieldLabel>
                    <FieldControl>
                        <PasswordInput autoComplete="new-password" {...register('newPassword')} />
                    </FieldControl>
                    <FieldMessage>{errors.newPassword?.message}</FieldMessage>
                </Field>

                <Field invalid={!!errors.confirmPassword}>
                    <FieldLabel className={labelClassName}>Repetir contraseña</FieldLabel>
                    <FieldControl>
                        <PasswordInput
                            autoComplete="new-password"
                            {...register('confirmPassword')}
                        />
                    </FieldControl>
                    <FieldMessage>{errors.confirmPassword?.message}</FieldMessage>
                </Field>
            </div>

            <div className="flex flex-col gap-2">
                <p
                    id="password-requirements"
                    className="min-h-5 text-sm font-medium text-muted-foreground"
                >
                    Requisitos de contraseña
                </p>
                <ul aria-labelledby="password-requirements" className="flex flex-wrap gap-6">
                    {passwordChecks(newPassword ?? '').map(({ id, label, met }) => (
                        <li key={id}>
                            <Tag
                                tone={met ? 'success' : 'neutral'}
                                leading={<Dot className="ml-0.5 size-4!" />}
                            >
                                {label}
                                {met && <span className="sr-only"> (cumplido)</span>}
                            </Tag>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="flex items-center justify-end gap-3">
                <Button type="button" variant="outline" onClick={close}>
                    Cancelar
                </Button>
                <Button type="submit" loading={isSubmitting}>
                    Actualizar contraseña
                </Button>
            </div>
        </form>
    );
}
