'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PasswordInput } from '@/components/auth/password-input';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldControl, FieldLabel, FieldMessage } from '@/components/ui/field';
import { resetPasswordFormSchema, type ResetPasswordFormInput } from '@/lib/validations/auth';

/**
 * Contraseña nueva y su repetición. Al guardarla vuelve al login con un aviso; si el enlace dejó de
 * servir, recarga la página para enseñar la pantalla de caducado.
 */
export function ResetPasswordForm({ token }: { token: string }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormInput>({ resolver: zodResolver(resetPasswordFormSchema) });

    /** Guarda la contraseña nueva. */
    async function onSubmit({ password }: ResetPasswordFormInput) {
        setError(null);
        const response = await fetch('/api/auth/restablecer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, password }),
        }).catch(() => null);
        if (response?.ok) return router.push('/auth/login?aviso=contrasena-actualizada');
        if (response?.status === 410) return router.refresh();
        setError('No hemos podido cambiar la contraseña. Inténtalo de nuevo.');
    }

    return (
        // `method="post"`: si se envía antes de que React cargue, la contraseña no va en la URL.
        <form
            method="post"
            onSubmit={handleSubmit(onSubmit)}
            className="flex w-full flex-col gap-12"
            noValidate
        >
            <div className="flex w-full flex-col gap-6">
                <Field id="password" invalid={!!errors.password}>
                    <FieldLabel>Nueva contraseña</FieldLabel>
                    <FieldControl>
                        <PasswordInput autoComplete="new-password" {...register('password')} />
                    </FieldControl>
                    <FieldMessage>{errors.password?.message}</FieldMessage>
                </Field>
                <Field id="confirmPassword" invalid={!!errors.confirmPassword}>
                    <FieldLabel>Repetir contraseña</FieldLabel>
                    <FieldControl>
                        <PasswordInput
                            autoComplete="new-password"
                            {...register('confirmPassword')}
                        />
                    </FieldControl>
                    <FieldMessage>{errors.confirmPassword?.message}</FieldMessage>
                </Field>
            </div>

            {error && <Alert type="error">{error}</Alert>}

            <Button
                type="submit"
                loading={isSubmitting}
                size="lg"
                variant="brand"
                className="w-full"
            >
                Restablecer contraseña
            </Button>
        </form>
    );
}
