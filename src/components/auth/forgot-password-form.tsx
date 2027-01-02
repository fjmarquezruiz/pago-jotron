'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthHeading, BackToLogin } from '@/components/auth/auth-heading';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldControl, FieldLabel, FieldMessage } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validations/auth';

/** Pide el correo y, al enviarlo, enseña el aviso "Revisa tu correo", exista o no la cuenta. */
export function ForgotPasswordForm() {
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

    /** Pide el correo para recuperar la contraseña. */
    async function onSubmit(data: ForgotPasswordInput) {
        setError(null);
        const response = await fetch('/api/auth/recuperar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        }).catch(() => null);
        if (response?.ok) return setSent(true);
        const body = await response?.json().catch(() => null);
        setError(body?.message ?? 'No hemos podido enviar el enlace. Inténtalo de nuevo.');
    }

    if (sent)
        return (
            <>
                <AuthHeading title="Revisa tu correo">
                    Si hay una cuenta con ese correo, te hemos enviado un enlace para restablecer la
                    contraseña. Caduca en 1 hora.
                </AuthHeading>
                <BackToLogin />
            </>
        );

    return (
        <>
            <AuthHeading title="¿Olvidaste tu contraseña?">
                Introduce la dirección de correo asociada a tu cuenta
            </AuthHeading>
            {/* `method="post"`: si se envía antes de que React cargue, los datos no van en la URL. */}
            <form
                method="post"
                onSubmit={handleSubmit(onSubmit)}
                className="flex w-full flex-col gap-12"
                noValidate
            >
                <Field id="email" invalid={!!errors.email}>
                    <FieldLabel>Correo electrónico</FieldLabel>
                    <FieldControl>
                        <Input
                            type="email"
                            autoComplete="email"
                            placeholder="juan.moreno@ejemplo.com"
                            {...register('email')}
                        />
                    </FieldControl>
                    <FieldMessage>{errors.email?.message}</FieldMessage>
                </Field>

                {error && <Alert type="error">{error}</Alert>}

                <Button
                    type="submit"
                    loading={isSubmitting}
                    size="lg"
                    variant="brand"
                    className="w-full"
                >
                    Enviar enlace de restablecimiento
                </Button>
            </form>
            <BackToLogin />
        </>
    );
}
