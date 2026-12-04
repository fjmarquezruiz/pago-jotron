/** Carpeta de Cloudinary de las imágenes de la portada (`pnpm db:images public/images/home pago-jotron/home`). */
export const HOME_IMAGES = 'pago-jotron/home';

/** Fotos del diseño asignadas a las tipologías de la semilla. */
const IMAGE_BY_TYPOLOGY: Record<string, string> = {
    Tinto: 'coleccion-botellas',
    Blanco: 'coleccion-uvas',
    Rosado: 'coleccion-luces',
    Generoso: 'coleccion-copas',
    Dulce: 'coleccion-copa',
    'Pasa moscatel': 'coleccion-uvas',
};

/** La de las tipologías que se creen desde el panel. */
const FALLBACK_IMAGE = 'coleccion-luces';

/**
 * Foto de la tarjeta de colección de una tipología.
 *
 * @param typology - Nombre de la tipología (`typologies.name`).
 * @returns `public_id` de Cloudinary.
 *
 * @example
 * collectionImage('Tinto'); // 'pago-jotron/home/coleccion-botellas'
 */
export function collectionImage(typology: string): string {
    return `${HOME_IMAGES}/${IMAGE_BY_TYPOLOGY[typology] ?? FALLBACK_IMAGE}`;
}
