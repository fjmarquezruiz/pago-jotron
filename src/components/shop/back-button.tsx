'use client';

import { useRouter } from 'next/navigation';
import { Button, type ButtonProps } from '@/components/ui/button';

/**
 * Botón que vuelve a la página anterior del historial (Figma: error-404, error-403 y
 * admin-error-404). Sin historial (un enlace abierto en una pestaña nueva) lleva a `fallback`.
 *
 * @param props.fallback - Destino cuando no hay a dónde volver.
 * @param props.variant - Estilo del botón.
 * @param props.children - Texto del botón.
 */
export function BackButton({
    fallback = '/',
    variant,
    children,
}: {
    fallback?: string;
    variant: ButtonProps['variant'];
    children: React.ReactNode;
}) {
    const router = useRouter();
    return (
        <Button
            type="button"
            variant={variant}
            onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
        >
            {children}
        </Button>
    );
}
