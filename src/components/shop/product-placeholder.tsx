import { cn } from '@/lib/utils';

/** Propiedades de `ProductPlaceholder`. */
interface ProductPlaceholderProps {
    /** Unidad de las presentaciones del producto: `ml` pinta una botella y `g` (pasas), una caja. */
    unit: 'ml' | 'g';
    className?: string;
}

/**
 * Imagen por defecto de un producto sin foto: el contorno en gris de su envase, que llena la caja de su
 * contenedor sin deformarse. Es decorativa (`aria-hidden`), porque el nombre del producto va
 * siempre al lado.
 *
 * @example
 * {image ? <CloudinaryImage src={image} alt={name} fill /> : <ProductPlaceholder unit="ml" />}
 */
export function ProductPlaceholder({ unit, className }: ProductPlaceholderProps) {
    return (
        <svg
            data-slot="product-placeholder"
            data-unit={unit}
            aria-hidden="true"
            viewBox={unit === 'ml' ? '0 0 100 300' : '0 0 200 160'}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinejoin="round"
            className={cn('absolute inset-0 size-full text-muted-foreground/40', className)}
        >
            {unit === 'ml' ? (
                <path
                    vectorEffect="non-scaling-stroke"
                    d="M39 8h22a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2v56c0 22 23 30 23 62v134a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10V150c0-32 23-40 23-62V32a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z"
                />
            ) : (
                <>
                    <path
                        vectorEffect="non-scaling-stroke"
                        d="M14 30h172a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V34a4 4 0 0 1 4-4Z"
                    />
                    <path
                        vectorEffect="non-scaling-stroke"
                        d="M18 62h164v70a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V62Z"
                    />
                </>
            )}
        </svg>
    );
}
