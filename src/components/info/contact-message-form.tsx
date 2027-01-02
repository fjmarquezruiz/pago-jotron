'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { PHONE_PREFIX_WIDTH, SPAIN_PREFIX } from '@/components/shop/contact-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldControl, FieldLabel, FieldMessage } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/phone-input';
import { Textarea } from '@/components/ui/textarea';
import { CONTACT_MESSAGE_MAX, contactSchema, type ContactValues } from '@/lib/validations/contact';

/** Clases de las etiquetas del formulario. */
const labelClassName = 'w-full text-muted-foreground [&>span]:ml-auto';

/** Formulario de contacto vacío. */
const EMPTY: ContactValues = { name: '', email: '', phone: '', subject: '', message: '' };

/** El prefijo es fijo (+34): el selector existe porque el diseño lo dibuja. */
function noop() {}

/**
 * Formulario "Envíanos un mensaje" (Figma: contact-content). Valida con `contactSchema`, envía a
 * `POST /api/contacto` y enseña el resultado debajo.
 *
 * @example
 * <ContactMessageForm />
 */
export function ContactMessageForm() {
    const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: EMPTY });

    /** Envía el mensaje de contacto. */
    async function onSubmit(values: ContactValues) {
        setResult(null);
        try {
            const response = await fetch('/api/contacto', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            });
            const { message } = await response.json();
            setResult({ ok: response.ok, message });
            if (response.ok) reset(EMPTY);
        } catch {
            setResult({ ok: false, message: 'No hay conexión. Inténtalo de nuevo.' });
        }
    }

    return (
        <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 content-start gap-6 sm:grid-cols-2"
        >
            <Field invalid={!!errors.name}>
                <FieldLabel className={labelClassName}>Nombre completo</FieldLabel>
                <FieldControl>
                    <Input
                        autoComplete="name"
                        placeholder="p.ej. Juan García"
                        {...register('name')}
                    />
                </FieldControl>
                <FieldMessage>{errors.name?.message}</FieldMessage>
            </Field>
            <Field invalid={!!errors.email}>
                <FieldLabel className={labelClassName}>Correo electrónico</FieldLabel>
                <FieldControl>
                    <Input
                        type="email"
                        autoComplete="email"
                        placeholder="p.ej. juan.garcia@correo.com"
                        {...register('email')}
                    />
                </FieldControl>
                <FieldMessage>{errors.email?.message}</FieldMessage>
            </Field>
            <Field invalid={!!errors.phone}>
                <FieldLabel indicator="optional" className={labelClassName}>
                    Teléfono
                </FieldLabel>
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
            <Field invalid={!!errors.subject}>
                <FieldLabel className={labelClassName}>Asunto</FieldLabel>
                <FieldControl>
                    <Input required maxLength={100} {...register('subject')} />
                </FieldControl>
                <FieldMessage>{errors.subject?.message}</FieldMessage>
            </Field>
            <Field invalid={!!errors.message} className="sm:col-span-2">
                <FieldLabel className={labelClassName}>Mensaje</FieldLabel>
                <FieldControl>
                    <Textarea
                        className="min-h-32"
                        maxLength={CONTACT_MESSAGE_MAX}
                        placeholder="¿En qué podemos ayudarte?"
                        {...register('message')}
                    />
                </FieldControl>
                <FieldMessage>{errors.message?.message}</FieldMessage>
            </Field>
            <div className="flex flex-col gap-4 sm:col-span-2">
                <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-60">
                    {isSubmitting ? 'Enviando…' : 'Enviar'}
                    <ArrowRight aria-hidden="true" />
                </Button>
                {result && <Alert type={result.ok ? 'success' : 'error'}>{result.message}</Alert>}
                <p className="text-xs text-muted-foreground">
                    Usamos tus datos solo para responderte.{' '}
                    <a href="/privacidad" className="underline">
                        Política de privacidad
                    </a>
                </p>
            </div>
        </form>
    );
}
