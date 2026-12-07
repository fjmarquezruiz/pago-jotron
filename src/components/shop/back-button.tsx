'use client';

import { useRouter } from 'next/navigation';
import { Button, type ButtonProps } from '@/components/ui/button';

/**
 * Botón que vuelve a la página anterior del historial (Figma: error-404, error-403 y
 * admin-error-404).
 *
 * @param props.variant - Estilo del botón.
 * @param props.children - Texto del botón.
 */
export function BackButton({
    variant,
    children,
}: {
    variant: ButtonProps['variant'];
    children: React.ReactNode;
}) {
    const router = useRouter();
    return (
        <Button type="button" variant={variant} onClick={() => router.back()}>
            {children}
        </Button>
    );
}
