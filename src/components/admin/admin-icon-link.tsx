'use client';

import Link from 'next/link';
import { IconButton } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Enlace que solo enseña un icono: el texto va en `aria-label` y en un tooltip.
 *
 * @param props.href - Destino.
 * @param props.label - Texto accesible y del tooltip.
 * @param props.className - Clases del botón (para ocultarlo según el ancho).
 *
 * @example
 * <AdminIconLink href="/admin/pedidos/4" label="Ver pedido PJ-120004"><Eye /></AdminIconLink>
 */
export function AdminIconLink({
    href,
    label,
    className,
    children,
}: {
    href: string;
    label: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <IconButton
                    asChild
                    variant="ghost"
                    size="xxs"
                    aria-label={label}
                    className={className}
                >
                    <Link href={href}>{children}</Link>
                </IconButton>
            </TooltipTrigger>
            <TooltipContent size="sm">{label}</TooltipContent>
        </Tooltip>
    );
}
