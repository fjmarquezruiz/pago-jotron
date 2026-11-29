'use client';

import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { IconButton } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * Campo de contraseña con botón para mostrarla u ocultarla (registro y Datos personales).
 * Usa `forwardRef` para que React Hook Form (`register`) pueda leer el valor con React 18.
 *
 * @example
 * <PasswordInput autoComplete="new-password" {...register('password')} />
 */
export const PasswordInput = forwardRef<HTMLInputElement, React.ComponentProps<typeof Input>>(
    (props, ref) => {
        const [visible, setVisible] = useState(false);
        return (
            <Input
                type={visible ? 'text' : 'password'}
                placeholder="••••••••••••"
                {...props}
                ref={ref}
                endIcon={
                    <IconButton
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => setVisible((v) => !v)}
                        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="mr-0.75"
                    >
                        {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                    </IconButton>
                }
            />
        );
    },
);
PasswordInput.displayName = 'PasswordInput';
