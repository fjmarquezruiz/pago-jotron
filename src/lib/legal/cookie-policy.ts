import type { LegalDocument } from './types';

/** Política de cookies. Si se añade o quita una cookie, hay que actualizar este texto. */
export const COOKIE_POLICY: LegalDocument = {
    path: '/cookies',
    title: 'Política de cookies',
    updatedAt: '2026-12-03',
    sections: [
        {
            id: 'que-son',
            title: 'Qué son las cookies',
            blocks: [
                'Son pequeños archivos que la web guarda en tu navegador. También usamos el almacenamiento local del navegador, que funciona de forma parecida.',
            ],
        },
        {
            id: 'necesarias',
            title: 'Necesarias',
            blocks: [
                'Hacen que la tienda funcione y no requieren tu consentimiento:',
                {
                    list: [
                        'age_verified: recuerda que has verificado tu edad. 30 días.',
                        'next-auth.session-token: mantiene tu sesión iniciada. Hasta 30 días.',
                        'next-auth.csrf-token y next-auth.callback-url: protegen el inicio de sesión. Hasta cerrar el navegador.',
                        'cookie_consent: guarda tu decisión sobre las cookies. 180 días.',
                        'pago-jotron-cart (almacenamiento local): guarda tu carrito hasta que lo vacíes.',
                        'Elecciones de la compra (almacenamiento de sesión): hasta cerrar la pestaña.',
                        '__stripe_mid y __stripe_sid (de Stripe, en el pago): previenen el fraude. Hasta 1 año y 30 minutos.',
                    ],
                },
            ],
        },
        {
            id: 'analisis',
            title: 'Análisis',
            blocks: [
                'Sirven para saber cómo se usa la web y mejorarla. Solo se activan si las aceptas. Ahora mismo no instalamos ninguna.',
            ],
        },
        {
            id: 'gestion',
            title: 'Cómo cambiar tu decisión',
            blocks: [
                'Pulsa «Configurar cookies» en el pie de página cuando quieras. También puedes borrar o bloquear las cookies desde tu navegador, aunque entonces algunas partes de la tienda pueden dejar de funcionar.',
            ],
        },
    ],
};
