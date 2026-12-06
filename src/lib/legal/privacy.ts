import { SITE_OWNER } from './owner';
import type { LegalDocument } from './types';

/**
 * Política de privacidad. Describe lo que la tienda hace de verdad con los datos. Borrador: la
 * bodega o su asesoría tienen que revisar plazos y proveedores antes de publicar.
 */
export const PRIVACY_POLICY: LegalDocument = {
    path: '/privacidad',
    title: 'Política de privacidad',
    updatedAt: '2026-12-05',
    sections: [
        {
            id: 'responsable',
            title: 'Responsable del tratamiento',
            blocks: [
                `${SITE_OWNER.tradeName} (razón social: ${SITE_OWNER.legalName}; CIF: ${SITE_OWNER.taxId}), con domicilio en ${SITE_OWNER.address}. Correo de contacto: ${SITE_OWNER.email}.`,
            ],
        },
        {
            id: 'datos',
            title: 'Información que recopilamos',
            blocks: [
                'Recogemos los datos que nos das al crear una cuenta y al comprar:',
                {
                    list: [
                        'Cuenta: correo electrónico, contraseña (guardada cifrada) y fecha de nacimiento.',
                        'Perfil y pedidos: nombre, apellidos, teléfono, NIF si lo indicas, direcciones de envío y facturación, y lo que has comprado.',
                        'Pago: los datos de la tarjeta los recoge directamente la pasarela de pago. No pasan por nuestro servidor.',
                    ],
                },
                'Si nos escribes desde el formulario de contacto, recibimos por correo tu nombre, correo, teléfono (si lo indicas) y mensaje para responderte. Para evitar abusos guardamos durante una hora una huella cifrada de tu dirección IP.',
                'La fecha de nacimiento que indicas en la pantalla de verificación de edad no se guarda: solo recordamos que la verificación es correcta.',
            ],
        },
        {
            id: 'finalidades',
            title: 'Para qué usamos tus datos y con qué base',
            blocks: [
                {
                    list: [
                        'Gestionar tu cuenta y tus pedidos, y enviarte los correos sobre ellos: ejecución del contrato.',
                        'Emitir facturas y cumplir las obligaciones fiscales y contables: obligación legal.',
                        'Comprobar que eres mayor de edad: obligación legal.',
                        'Proteger la tienda frente a fraudes y usos indebidos: interés legítimo.',
                        'Analizar el uso de la web, solo si aceptas las cookies de análisis: consentimiento.',
                    ],
                },
            ],
        },
        {
            id: 'conservacion',
            title: 'Cuánto tiempo los conservamos',
            blocks: [
                'Los datos de tu cuenta se conservan mientras la mantengas. Al eliminarla anonimizamos tu nombre, teléfono, NIF y correo.',
                'Los pedidos, las facturas y las direcciones asociadas se conservan durante los plazos que fijan las leyes fiscales y mercantiles (hasta seis años según el Código de Comercio).',
            ],
        },
        {
            id: 'destinatarios',
            title: 'Con quién los compartimos',
            blocks: [
                'No vendemos tus datos. Los tratan por encargo nuestro los proveedores necesarios para prestar el servicio:',
                {
                    list: [
                        'Stripe: cobro con tarjeta.',
                        'Proveedores de alojamiento web, base de datos y correo electrónico.',
                        'OpenFreeMap: mapa de la página de contacto. Al cargarlo, tu navegador le envía tu dirección IP.',
                        'La empresa de transporte que entrega tu pedido.',
                    ],
                },
                'Algunos pueden tratar datos fuera del Espacio Económico Europeo con las garantías que exige el RGPD. También los comunicamos a las administraciones cuando la ley lo obliga.',
            ],
        },
        {
            id: 'derechos',
            title: 'Tus derechos',
            blocks: [
                'Según el RGPD y la LOPDGDD puedes acceder a tus datos, rectificarlos, suprimirlos, oponerte a su tratamiento, limitarlo, pedir su portabilidad y retirar tu consentimiento.',
                `Puedes cambiar tus datos y eliminar tu cuenta desde Mi cuenta, o escribirnos a ${SITE_OWNER.email}. Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).`,
            ],
        },
    ],
};
