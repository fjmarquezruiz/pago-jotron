import { SITE_OWNER } from './owner';
import type { LegalDocument } from './types';

/** Aviso legal. Borrador: la bodega o su asesoría tienen que revisarlo antes de publicar. */
export const LEGAL_NOTICE: LegalDocument = {
    path: '/aviso-legal',
    title: 'Aviso legal',
    updatedAt: '2026-12-03',
    sections: [
        {
            id: 'titular',
            title: 'Titular del sitio web',
            blocks: [
                'En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI), estos son los datos del titular de la web:',
                {
                    list: [
                        `Nombre comercial: ${SITE_OWNER.tradeName}`,
                        `Razón social: ${SITE_OWNER.legalName}`,
                        `CIF: ${SITE_OWNER.taxId}`,
                        `Domicilio: ${SITE_OWNER.address}`,
                        `Datos registrales: ${SITE_OWNER.registry}`,
                        `Correo electrónico: ${SITE_OWNER.email}`,
                    ],
                },
            ],
        },
        {
            id: 'objeto',
            title: 'Objeto',
            blocks: [
                'Esta web presenta la bodega y permite comprar sus productos y los de otras bodegas andaluzas. La compra se rige además por las condiciones de compra.',
            ],
        },
        {
            id: 'uso',
            title: 'Condiciones de uso',
            blocks: [
                'La venta de bebidas alcohólicas está reservada a mayores de 18 años. Al acceder a la tienda tienes que indicar tu fecha de nacimiento.',
                'Te comprometes a usar la web de forma lícita, a no dañar su funcionamiento y a dar datos veraces. Si creas una cuenta, eres responsable de guardar tu contraseña.',
            ],
        },
        {
            id: 'propiedad',
            title: 'Propiedad intelectual e industrial',
            blocks: [
                'Los textos, imágenes, logotipos, diseño y código de esta web pertenecen a su titular o se usan con permiso de sus autores. No se pueden copiar ni distribuir sin autorización, salvo en los casos que permite la ley.',
            ],
        },
        {
            id: 'responsabilidad',
            title: 'Responsabilidad',
            blocks: [
                'Procuramos que la información esté actualizada y que la web funcione sin interrupciones, pero puede haber errores o paradas por mantenimiento o causas ajenas. No respondemos del contenido de las páginas externas a las que enlazamos.',
            ],
        },
        {
            id: 'legislacion',
            title: 'Legislación aplicable',
            blocks: [
                'Este aviso se rige por la legislación española. Si eres consumidor, los juzgados competentes son los de tu domicilio.',
            ],
        },
    ],
};
