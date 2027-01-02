/** Grupos del índice de ayuda. */
export type HelpGroup = 'Empezar' | 'Visitante' | 'Cliente' | 'Panel de administración';

/** Captura de pantalla de un apartado (en `public/images/ayuda/`). */
export interface HelpImage {
    /** Nombre del fichero, sin extensión. */
    name: string;
    alt: string;
    width: number;
    height: number;
}

/** Sección de la página de ayuda. */
export interface HelpSection {
    /** Grupo del índice. */
    group: HelpGroup;
    /** Capturas que acompañan a los pasos. */
    images?: HelpImage[];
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
        group: 'Empezar',
        id: 'perfiles',
        title: 'Quién puede hacer qué',
        steps: [
            'Visitante: entra sin cuenta. Ve los vinos, llena el carrito, escribe a la bodega y puede registrarse.',
            'Cliente: además compra, consulta y cancela sus pedidos, descarga facturas y gestiona sus datos.',
            'Editor: además entra en el panel y gestiona el catálogo, las bodegas, las denominaciones, las uvas y las tipologías.',
            'Administrador: además gestiona los pedidos, los usuarios, los tipos de envío, el bloqueo de ventas y el registro de actividad.',
        ],
    },
    {
        group: 'Empezar',
        id: 'navegacion',
        title: 'Moverte por la tienda',
        steps: [
            'Arriba tienes «La tienda», «La bodega», «Contacto» y el carrito. En el móvil están en el menú.',
            'Con «Iniciar sesión» entras en tu cuenta. Después verás «Mi cuenta» y, si eres del equipo, «Panel».',
            'Abajo, en el pie, están las preguntas frecuentes, las páginas legales, «Configurar cookies» y esta ayuda.',
        ],
        errors: [
            {
                message: 'Página no encontrada',
                help: 'La dirección no existe o ha cambiado. Pulsa «Volver atrás» o «Ir a la bodega».',
            },
            {
                message: 'Acceso denegado',
                help: 'Tu cuenta no tiene permiso para esa zona. Vuelve atrás o entra con otra cuenta.',
            },
        ],
    },
    {
        group: 'Empezar',
        id: 'edad',
        title: 'Verificar la edad',
        images: [
            {
                name: 'edad',
                alt: 'Pantalla de verificación de edad con el día, el mes, el año y el botón «Entrar al sitio»',
                width: 1100,
                height: 720,
            },
        ],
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
        group: 'Visitante',
        id: 'catalogo',
        title: 'Buscar vinos',
        link: { href: '/productos', label: 'Ver la tienda' },
        images: [
            {
                name: 'catalogo',
                alt: 'Tienda con los filtros, el buscador, «Ordenar por» y las tarjetas de vino',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'En «La tienda» salen 12 productos por página, los más recientes primero.',
            'Escribe en el buscador. No hace falta poner tildes ni mayúsculas.',
            'Filtra por tipología, denominación, bodega, uva, añada o precio. En el móvil están en el botón «Filtros».',
            'Quita un filtro con su × o todos con «Borrar todo». Con «Ordenar por» cambias el orden.',
            '«Desde» significa que hay varias presentaciones y ese es el precio de la más barata.',
        ],
        errors: [
            {
                message: 'Ningún producto cumple estos filtros',
                help: 'Quita algún filtro o pulsa «Quitar filtros».',
            },
        ],
    },
    {
        group: 'Visitante',
        id: 'producto',
        title: 'Ficha de producto',
        images: [
            {
                name: 'producto',
                alt: 'Ficha de Jotrón Tinto Roble con la foto, el precio, la presentación y la cantidad',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Verás la foto, la bodega, la denominación de origen, la descripción y el precio.',
            'Elige la presentación y la cantidad, y pulsa «Añadir al carrito». Como máximo, lo que quede en stock.',
            'Abre «Envío y devoluciones» para ver los plazos y los precios de envío.',
            'Más abajo están las notas de cata, la ficha técnica y «También te puede gustar».',
        ],
        errors: [
            {
                message: 'Esta presentación está agotada',
                help: 'Elige otro formato o vuelve más adelante.',
            },
            {
                message: 'Este producto no está disponible',
                help: 'Se ha retirado o ya no está a la venta. Vuelve al catálogo.',
            },
        ],
    },
    {
        group: 'Visitante',
        id: 'carrito',
        title: 'Usar el carrito',
        link: { href: '/carrito', label: 'Ver el carrito' },
        images: [
            {
                name: 'carrito',
                alt: 'Carrito con una línea, su cantidad, el precio y la papelera',
                width: 1100,
                height: 720,
            },
        ],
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
        group: 'Visitante',
        id: 'registro',
        title: 'Crear una cuenta',
        link: { href: '/auth/registro', label: 'Ir al registro' },
        images: [
            {
                name: 'registro',
                alt: 'Formulario para crear una cuenta',
                width: 1100,
                height: 720,
            },
        ],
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
        group: 'Visitante',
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
        group: 'Cliente',
        id: 'acceso',
        title: 'Iniciar sesión y recuperar la contraseña',
        link: { href: '/auth/login', label: 'Ir a iniciar sesión' },
        images: [
            {
                name: 'acceso',
                alt: 'Formulario de inicio de sesión con el enlace «¿Olvidaste tu contraseña?»',
                width: 1100,
                height: 720,
            },
        ],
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
        group: 'Cliente',
        id: 'pago',
        title: 'Comprar y pagar',
        link: { href: '/checkout', label: 'Ir a pagar' },
        images: [
            {
                name: 'checkout',
                alt: 'Paso Datos de la compra, con la información de contacto',
                width: 1100,
                height: 720,
            },
        ],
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
        group: 'Cliente',
        id: 'envios',
        title: 'Envíos y recogida en bodega',
        link: { href: '/preguntas-frecuentes', label: 'Ver las preguntas frecuentes' },
        steps: [
            'Enviamos a la Península y Baleares. La factura sí puede ir a una dirección de Canarias, Ceuta o Melilla.',
            'Cada forma de envío enseña su precio y su plazo al hacer el pedido y en la ficha del vino.',
            'La recogida en bodega es gratis y solo pide la dirección de facturación.',
            'Recoges en Camino de los Montes, km 5, 29013 Málaga: de lunes a viernes de 10:00 a 18:00 y los sábados de 10:00 a 14:00.',
            'Espera a que te llegue el correo de que está listo para recoger.',
        ],
    },
    {
        group: 'Cliente',
        id: 'pedidos',
        title: 'Seguir, cancelar y facturas',
        link: { href: '/cuenta/pedidos', label: 'Ver mis pedidos' },
        images: [
            {
                name: 'pedidos',
                alt: 'Historial de pedidos con el número, la fecha, el total y el estado',
                width: 1100,
                height: 490,
            },
            {
                name: 'pedido',
                alt: 'Detalle de un pedido confirmado, con sus pasos y el botón «Cancelar pedido»',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Entra en «Mi cuenta» y en «Historial de pedidos». Con «Filtrar» buscas por estado o por fecha.',
            'Abre un pedido para ver los productos, el envío y en qué paso está: Confirmado, En proceso, Preparado, Enviado y Entregado.',
            'Para cancelarlo pulsa «Cancelar pedido». Tienes 24 horas desde la compra, mientras no se haya preparado. No se puede deshacer.',
            'Si pagaste con tarjeta, te devolvemos el importe en unos días.',
            'Cuando esté entregado, descarga la factura con «Factura (PDF)». Con NIF, o si pasa de 400 €, es completa; si no, simplificada.',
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
        group: 'Cliente',
        id: 'correos',
        title: 'Correos que te enviamos',
        steps: [
            'Al crear la cuenta, uno de bienvenida.',
            'Del pedido: cuando se confirma, cuando se envía o está listo para recoger, cuando se entrega y si se anula.',
            'De la cuenta: el enlace para recuperar la contraseña, el aviso de que ha cambiado y la confirmación de que se ha eliminado.',
            'Si un administrador cambia tu rol o desactiva tu cuenta, también te avisamos.',
            'Si no te llega alguno, mira en la carpeta de correo no deseado.',
        ],
    },
    {
        group: 'Cliente',
        id: 'cuenta',
        title: 'Tus datos y direcciones',
        link: { href: '/cuenta/datos-personales', label: 'Ver mis datos' },
        images: [
            {
                name: 'datos',
                alt: 'Datos personales con el menú de la cuenta',
                width: 1100,
                height: 720,
            },
        ],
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
        group: 'Panel de administración',
        id: 'panel',
        title: 'Entrar y panel de control',
        images: [
            {
                name: 'panel',
                alt: 'Panel de control con las cifras, los pedidos recientes y los vinos más vendidos',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Solo lo ven el editor y el administrador, desde el enlace «Panel».',
            'El menú enseña a cada uno lo que puede usar. En el móvil se abre con el botón de menú.',
            'El panel de control resume el catálogo y los vinos más vendidos. El administrador ve además los pedidos y la actividad reciente.',
            'En las tablas, el nombre lleva a la ficha y el menú ⋯ tiene el resto de acciones. Las que cambian un estado piden confirmación.',
            'En pantallas estrechas las tablas se deslizan hacia los lados.',
        ],
    },
    {
        group: 'Panel de administración',
        id: 'panel-productos',
        title: 'Productos',
        images: [
            {
                name: 'panel-productos',
                alt: 'Listado del catálogo con sus filtros y el botón «Nuevo producto»',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'En «Catálogo», busca con la lupa o usa «Filtrar».',
            'Con «Nuevo producto» rellena los datos, la imagen, las uvas, la ficha y las presentaciones, cada una con su precio y sus existencias.',
            'Desde la fila o la ficha puedes ponerlo a la venta o bloquear sus ventas.',
        ],
        errors: [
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
    {
        group: 'Panel de administración',
        id: 'panel-maestros',
        title: 'Bodegas, denominaciones, uvas y tipologías',
        images: [
            {
                name: 'panel-maestros',
                alt: 'Listado de bodegas con sus filtros y el botón «Nueva bodega»',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Cada una tiene su apartado en el menú, con su listado y su botón para crear.',
            'Bodegas y denominaciones se pueden buscar y filtrar.',
            'Solo se puede eliminar lo que no use ningún producto. El borrado es definitivo.',
            'Las tipologías se usan en la ficha de producto y en los filtros de la tienda.',
        ],
    },
    {
        group: 'Panel de administración',
        id: 'panel-bloqueo',
        title: 'Bloqueo de ventas',
        images: [
            {
                name: 'panel-bloqueo',
                alt: 'Ventana que confirma el bloqueo de ventas de una bodega',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Solo el administrador puede bloquear las ventas de una bodega o de una denominación.',
            'Sus vinos dejan de venderse en la tienda. Antes de confirmar, la ventana avisa de los pedidos en curso.',
            'Esos pedidos no cambian y siguen su curso. Después puedes desbloquear las ventas.',
        ],
    },
    {
        group: 'Panel de administración',
        id: 'panel-pedidos',
        title: 'Gestionar pedidos',
        images: [
            {
                name: 'panel-pedido',
                alt: 'Pedido en el panel con los botones «Anular pedido» y «Pasar a Preparado»',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Solo el administrador. En «Pedidos», busca por número o correo, o usa «Filtrar».',
            'Abre el pedido y avanza un paso con el botón principal, por ejemplo «Pasar a Enviado».',
            'Con «Anular pedido» lo anulas, indicando el motivo. Un pedido nunca se borra.',
            'Un pedido que lleva más de 15 días en el mismo paso se bloquea solo, para revisarlo.',
        ],
    },
    {
        group: 'Panel de administración',
        id: 'panel-usuarios',
        title: 'Gestionar usuarios',
        images: [
            {
                name: 'panel-usuarios',
                alt: 'Listado de usuarios de demostración',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Solo el administrador. En «Usuarios», busca por nombre o correo.',
            'Abre una cuenta para ver sus direcciones y pedidos.',
            'Puedes cambiar su rol, desactivarla o volver a activarla. Los usuarios no se borran desde el panel.',
        ],
        errors: [
            {
                message: 'Siempre debe quedar al menos un administrador',
                help: 'No se puede desactivar ni cambiar el rol del último administrador.',
            },
        ],
    },
    {
        group: 'Panel de administración',
        id: 'panel-envios',
        title: 'Tipos de envío',
        images: [
            {
                name: 'panel-envios',
                alt: 'Listado de tipos de envío con su plazo',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Solo el administrador. Con «Nuevo tipo de envío» indicas el nombre, el precio y el plazo.',
            'Una opción sin plazo es la recogida en bodega.',
            'Puedes editarlos, o desactivarlos para que no se ofrezcan al hacer el pedido.',
        ],
        errors: [
            {
                message: 'No se puede desactivar el último tipo de envío activo',
                help: 'Activa o crea otro antes.',
            },
        ],
    },
    {
        group: 'Panel de administración',
        id: 'panel-actividad',
        title: 'Registro de actividad',
        images: [
            {
                name: 'panel-actividad',
                alt: 'Registro de actividad con un cambio de estado de un pedido',
                width: 1100,
                height: 720,
            },
        ],
        steps: [
            'Solo el administrador. Recoge los cambios del equipo en pedidos, catálogo, usuarios y envíos.',
            'Busca un texto o filtra por fechas, usuario y tipo.',
            'Es de solo lectura.',
        ],
    },
    {
        group: 'Panel de administración',
        id: 'informes',
        title: 'Facturas y listados',
        steps: [
            'La factura en PDF se descarga de un pedido entregado: el cliente desde «Mi cuenta» y el administrador desde «Pedidos».',
            'Para consultar datos usa los listados de pedidos, productos, usuarios y actividad con sus filtros.',
            'Los listados se ven en pantalla; no se exportan a un fichero.',
        ],
    },
];
