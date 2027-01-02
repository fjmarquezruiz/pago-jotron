import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * Enlace «¿Necesitas ayuda?» junto a los errores que bloquean al usuario. Abre el apartado en otra
 * pestaña para no perder lo escrito en el formulario.
 *
 * @param props.section - `id` del apartado en `/ayuda`.
 * @param props.className - Clases extra.
 *
 * @example
 * <HelpLink section="pago" />
 */
export function HelpLink({ section, className }: { section: string; className?: string }) {
    return (
        <Link
            href={`/ayuda#${section}`}
            target="_blank"
            className={cn(
                'flex min-h-control-lg w-fit items-center text-sm underline underline-offset-4 lg:min-h-control-md',
                className,
            )}
        >
            ¿Necesitas ayuda?<span className="sr-only"> (se abre en otra pestaña)</span>
        </Link>
    );
}
