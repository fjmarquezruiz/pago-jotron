'use client';

import Image, { type ImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cloudinaryLoader } from '@/lib/cloudinary';
import { cn } from '@/lib/utils';

/** Propiedades de `CloudinaryImage`. */
export type CloudinaryImageProps = Omit<ImageProps, 'loader' | 'src'> & {
    /** `public_id` de la imagen en Cloudinary, con su carpeta (`pago-jotron/productos/payoya-negra-2022`). */
    src: string;
};

/**
 * `next/image` para imágenes alojadas en Cloudinary. Le pasa `cloudinaryLoader`, así Cloudinary
 * sirve cada tamaño y Next no las optimiza. Es un componente de cliente porque una función no puede
 * pasarse como prop desde un Server Component. El resto de props (`alt`, `fill`, `sizes`,
 * `priority`…) van tal cual a `next/image`.
 *
 * Mientras carga la foto se pinta de `bg-muted` (el gris del sistema de diseño) y se quita al
 * cargar, para que las imágenes con transparencia (botellas en PNG) no se queden con fondo gris.
 * Si la foto ya estaba cargada al montar (caché, `priority`), el gris no llega a verse. Un `onLoad`
 * propio se llama también, y `placeholder` y `blurDataURL` pasan a `next/image` sin tocarlos.
 *
 * Solo para imágenes subidas a Cloudinary: las de `public/` siguen usando `next/image` a secas.
 *
 * @example
 * <CardMedia>
 *     <CloudinaryImage
 *         src="pago-jotron/productos/payoya-negra-2022"
 *         alt="Botella de Payoya Negra 2022"
 *         fill
 *         sizes="(min-width: 1024px) 33vw, 100vw"
 *         className="object-contain"
 *     />
 * </CardMedia>
 */
export function CloudinaryImage({ alt, src, className, onLoad, ...props }: CloudinaryImageProps) {
    const [loaded, setLoaded] = useState(false);
    const ref = useRef<HTMLImageElement>(null);

    // El evento `load` puede haber pasado antes de hidratar el componente
    useEffect(() => {
        if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
    }, []);

    return (
        <Image
            {...props}
            ref={ref}
            alt={alt}
            src={src}
            loader={cloudinaryLoader}
            className={cn(!loaded && 'bg-muted', className)}
            onLoad={(event) => {
                setLoaded(true);
                onLoad?.(event);
            }}
        />
    );
}
