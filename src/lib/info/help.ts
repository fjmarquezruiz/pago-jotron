export interface HelpSection {
    /** Ancla de la sección (`/ayuda#pago`). La usan los enlaces de ayuda contextual. */
    id: string;
    title: string;
    /** Enlace a la página de la tienda de la que habla. */
    link?: { href: string; label: string };
    steps: string[];
    /** Avisos que puede ver el usuario y qué hacer. */
    errors?: { message: string; help: string }[];
}

/**
 * Ayuda en la aplicación (3.8.3). Los textos citan los botones y los avisos reales: si cambia uno en
 * la interfaz, hay que cambiarlo aquí. Es una página pública, así que no lleva cuentas ni claves.
 */
export const HELP_SECTIONS: HelpSection[] = [
    {
        id: 'edad',
        title: 'Verificar la edad',
        steps: [
            'La primera vez que entras en la tienda, elige el día, el mes y el año en que naciste.',
            'Pulsa «Entrar al sitio». Con 18 años o más entras, y no te lo volvemos a pedir en 30 días en ese navegador.',
            'No guardamos tu fecha de nacimiento, solo que la verificación es correcta.',
        ],
        errors: [
            {
                message: 'Vuelve cuando tengas 18 años',
                help: 'La fecha indica que eres menor. Si te has equivocado, pulsa «Volver» y corrígela.',
            },
            {
                message: 'La fecha no existe',
                help: 'Revisa el día y el mes (por ejemplo, no hay 31 de febrero).',
            },
        ],
    },
    {
        id: 'registro',
        title: 'Crear una cuenta',
        link: { href: '/auth/registro', label: 'Ir al registro' },
        steps: [
            'Escribe tu correo y una contraseña de 8 caracteres o más, con mayúscula, minúscula y número. Repítela.',
            'Elige tu fecha de nacimiento y acepta las condiciones y la política de privacidad.',
            'Pulsa «Crear cuenta». Entras con la sesión iniciada y te llega un correo de bienvenida.',
        ],
        errors: [
            {
                message: 'Ya existe una cuenta con ese correo',
                help: 'Inicia sesión con él o recupera la contraseña.',
            },
            {
                message: 'Las contraseñas no coinciden',
                help: 'Escribe la misma en los dos campos.',
            },
            {
                message: 'Tienes que ser mayor de edad (18 años o más) para registrarte',
                help: 'No se pueden crear cuentas de menores.',
            },
        ],
    },
    {
        id: 'acceso',
        title: 'Iniciar sesión y recuperar la contraseña',
        link: { href: '/auth/login', label: 'Ir a iniciar sesión' },
        steps: [
            'Escribe tu correo y tu contraseña. El icono del ojo la muestra u oculta.',
            'Si no la recuerdas, pulsa «¿Olvidaste tu contraseña?», escribe tu correo y pulsa «Enviar enlace de restablecimiento».',
            'Abre el enlace que te llega. Caduca en 1 hora y solo sirve una vez.',
            'Escribe dos veces la contraseña nueva y pulsa «Restablecer contraseña».',
        ],
        errors: [
            {
                message: 'Email o contraseña incorrectos',
                help: 'Revisa los dos campos. Por seguridad no decimos cuál falla.',
            },
            {
                message: 'Tu cuenta está desactivada',
                help: 'Escríbenos desde la página de contacto para reactivarla.',
            },
            {
                message: 'El enlace ha caducado',
                help: 'Pulsa «Pedir un enlace nuevo».',
            },
        ],
    },
    {
        id: 'catalogo',
        title: 'Buscar vinos',
        link: { href: '/productos', label: 'Ver la tienda' },
        steps: [
            'Escribe en el buscador. No hace falta poner tildes ni mayúsculas.',
            'Filtra por tipología, denominación, bodega, uva, añada o precio. En el móvil están en el botón «Filtros».',
            'Quita un filtro con su × o todos con «Borrar todo». Con «Ordenar por» cambias el orden.',
            'En la ficha del vino, elige la presentación y la cantidad, y pulsa «Añadir al carrito».',
        ],
        errors: [
            {
                message: 'Ningún producto cumple estos filtros',
                help: 'Quita algún filtro o pulsa «Quitar filtros».',
            },
            {
                message: 'Esta presentación está agotada',
                help: 'Elige otro formato o vuelve más adelante.',
            },
        ],
    },
    {
        id: 'carrito',
        title: 'Usar el carrito',
        link: { href: '/carrito', label: 'Ver el carrito' },
        steps: [
            'Puedes llenar el carrito sin cuenta. Se guarda en tu navegador.',
            'Cambia la cantidad de cada línea o quítala con la papelera.',
            'Al iniciar sesión, se une al carrito de tu cuenta y lo tienes en cualquier dispositivo.',
        ],
        errors: [
            {
                message: 'Hemos ajustado la cantidad',
                help: 'Quedan menos unidades de las que habías pedido. Revisa el total.',
            },
            {
                message: 'Tu carrito está lleno',
                help: 'Admite 50 productos distintos como máximo. Quita alguna línea.',
            },
        ],
    },
    {
        id: 'pago',
        title: 'Comprar y pagar',
        link: { href: '/checkout', label: 'Ir a pagar' },
        steps: [
            'Desde el carrito, pulsa «Continuar» e inicia sesión si no lo has hecho.',
            'Completa tus datos y elige envío a domicilio (Península y Baleares) o recogida gratis en la bodega. Pulsa «Continuar pago».',
            'Escribe los datos de la tarjeta y pulsa «Realizar pedido». Los gestiona Stripe y no pasan por nuestro servidor.',
            'Verás «¡Pedido confirmado!» con el número de pedido y te llegará un correo con el resumen.',
        ],
        errors: [
            {
                message: 'No se ha realizado ningún cargo',
                help: 'El pago no se ha completado y tu carrito sigue igual. Revisa la tarjeta o usa otra.',
            },
            {
                message: 'El importe del pedido ha cambiado',
                help: 'Ha cambiado un precio o el stock. Revisa el total y vuelve a pulsar «Realizar pedido».',
            },
            {
                message: 'Solo enviamos a la Península y Baleares',
                help: 'Usa otra dirección de envío o elige la recogida en bodega.',
            },
        ],
    },
    {
        id: 'pedidos',
        title: 'Tus pedidos y facturas',
        link: { href: '/cuenta/pedidos', label: 'Ver mis pedidos' },
        steps: [
            'Entra en «Mi cuenta» y en «Historial de pedidos». Puedes filtrar por estado o por fecha.',
            'Abre un pedido para ver los productos, el envío y en qué paso está.',
            'Puedes cancelarlo durante las 24 horas siguientes a la compra, mientras no se haya preparado. No se puede deshacer.',
            'Cuando esté entregado, descarga la factura con «Factura (PDF)».',
        ],
        errors: [
            {
                message: 'Ya no puedes cancelar este pedido',
                help: 'Han pasado 24 horas o ya se está preparando. Escríbenos si lo necesitas.',
            },
            {
                message: 'Tu pedido está en revisión',
                help: 'Nos pondremos en contacto contigo.',
            },
        ],
    },
    {
        id: 'cuenta',
        title: 'Tus datos y direcciones',
        link: { href: '/cuenta/datos-personales', label: 'Ver mis datos' },
        steps: [
            'En «Datos personales» cambia tu nombre, teléfono o NIF y pulsa «Guardar cambios». El correo y la fecha de nacimiento no se pueden cambiar.',
            'Con «Cambiar contraseña» pones una nueva. Te avisamos por correo.',
            'En «Direcciones» puedes añadir, editar y eliminar las de envío y las de facturación.',
            '«Eliminar mi cuenta» borra tus datos personales. Los pedidos y las facturas se conservan porque lo exige la ley.',
        ],
        errors: [
            {
                message: 'No puedes eliminar tu cuenta mientras tengas pedidos en curso',
                help: 'Espera a que se entreguen o se anulen.',
            },
        ],
    },
    {
        id: 'contacto',
        title: 'Contacto y cookies',
        link: { href: '/contacto', label: 'Ir a contacto' },
        steps: [
            'Para escribirnos, rellena nombre, correo, asunto y mensaje y pulsa «Enviar». El teléfono es opcional.',
            'Puedes aceptar o rechazar las cookies opcionales. Para cambiarlo, pulsa «Configurar cookies» en el pie.',
        ],
        errors: [
            {
                message: 'Has enviado demasiados mensajes',
                help: 'Hay un límite de 5 por hora. Vuelve a intentarlo más tarde.',
            },
        ],
    },
    {
        id: 'panel',
        title: 'Panel de administración',
        steps: [
            'Solo lo ven el editor y el administrador, desde el enlace «Panel». El panel de control resume los pedidos, el poco stock y la actividad.',
            'Editor y administrador gestionan el catálogo: productos, bodegas, denominaciones, variedades de uva y tipologías.',
            'El administrador además avanza o anula pedidos, gestiona usuarios y tipos de envío, bloquea las ventas de una bodega o denominación y consulta el registro de actividad.',
            'Los pedidos y los usuarios no se borran. Las acciones que cambian un estado piden confirmación.',
        ],
        errors: [
            {
                message: 'Siempre debe quedar al menos un administrador',
                help: 'No se puede desactivar ni cambiar el rol del último administrador.',
            },
            {
                message: 'No se puede poner a la venta',
                help: 'La bodega o la denominación del vino tienen las ventas bloqueadas. Desbloquéalas antes.',
            },
            {
                message: 'Las existencias han cambiado mientras editabas',
                help: 'Revisa las cantidades recargadas y vuelve a guardar.',
            },
        ],
    },
];
