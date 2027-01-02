import { Role } from '@/types/auth';

/** Rutas públicas exactas. */
const PUBLIC_EXACT = ['/'];
/** Prefijos de ruta que se ven sin sesión. */
const PUBLIC_PREFIXES = [
    '/productos',
    // El carrito se ve y se llena sin sesión (con la verificación de edad); para comprar sí hace falta.
    '/carrito',
    '/auth',
    '/api/auth',
    '/api/verificar-edad',
    // Tareas programadas de Vercel: no llevan sesión; cada ruta exige `Authorization: Bearer ${CRON_SECRET}`.
    '/api/cron',
    // Las líneas del carrito (precio y stock de las presentaciones): lo mismo que enseña el
    // catálogo, y el invitado también tiene carrito.
    '/api/carrito',
    '/acceso-denegado',
    '/verificar-edad',
    '/aviso-legal',
    '/condiciones',
    '/privacidad',
    '/cookies',
    // Páginas informativas (RF11): sin sesión, pero con la verificación de edad.
    '/contacto',
    '/la-bodega',
    '/preguntas-frecuentes',
    '/ayuda',
    '/api/contacto',
];
/** Rutas que se pueden ver sin haber verificado la edad: acceso, API, la propia verificación, ayuda y páginas legales. */
const AGE_GATE_EXEMPT = [
    '/auth',
    '/api',
    '/verificar-edad',
    '/aviso-legal',
    '/condiciones',
    '/privacidad',
    '/cookies',
    // La ayuda explica la propia verificación: tiene que abrirse sin haberla pasado.
    '/ayuda',
];
/**
 * Páginas que necesitan sesión (RF1). Una dirección que no esté aquí ni sea de la API pasa, y si no
 * existe da el 404. `access-routes.test.ts` falla si una página no es ni pública ni privada.
 */
const PRIVATE_PAGES = ['/admin', '/cuenta', '/pedidos', '/checkout', '/sistema-diseno'];
/** Rutas reservadas al administrador. */
const ADMIN_ONLY = [
    '/admin/usuarios',
    '/admin/pedidos',
    '/admin/envios',
    '/admin/auditoria',
    '/sistema-diseno',
    // Las API de administración de cada sección solo del administrador (cada ruta comprueba además
    // el rol por su cuenta con `requireRole`). El catálogo (`/api/admin/productos`…) es también del
    // editor y por eso no está aquí.
    '/api/admin/pedidos',
    '/api/admin/usuarios',
    '/api/admin/envios',
    '/api/admin/auditoria',
];

/** Comprueba si `path` es `prefix` o cuelga de él (`/admin` sí, `/administracion` no). */
function matches(path: string, prefix: string): boolean {
    return path === prefix || path.startsWith(`${prefix}/`);
}

/**
 * La ruta como la puede entender el enrutador: sin `%xx`, sin barras repetidas y en minúsculas, para
 * que `/%61dmin` o `/Checkout` no se salten la protección.
 */
function normalize(path: string): string {
    let decoded = path;
    try {
        decoded = decodeURIComponent(path);
    } catch {
        // Un `%` suelto: se compara tal cual.
    }
    return decoded.replace(/\/{2,}/g, '/').toLowerCase();
}

/** Indica si una ruta es de una página que necesita sesión. */
export function isPrivatePage(path: string): boolean {
    const route = normalize(path);
    return PRIVATE_PAGES.some((p) => matches(route, p));
}

/**
 * Indica si una ruta es pública (no necesita sesión). En la API, todo lo que no esté aquí es privado
 * (RF1).
 * @param path Ruta de la petición, p. ej. `/productos/fino`.
 */
export function isPublicPath(path: string): boolean {
    return PUBLIC_EXACT.includes(path) || PUBLIC_PREFIXES.some((p) => matches(path, p));
}

/**
 * Decide si un rol puede entrar en una ruta (RF1). Lo usa el middleware.
 * @param path Ruta de la petición.
 * @param role Rol de la sesión, o `null` si no hay sesión.
 * @returns `ok` si entra, `login` si necesita sesión y `denied` si su rol no basta.
 */
export function checkAccess(path: string, role: Role | null): 'ok' | 'login' | 'denied' {
    if (isPublicPath(path)) return 'ok';
    const route = normalize(path);
    if (!matches(route, '/api') && !isPrivatePage(route)) return 'ok';
    if (!role) return 'login';
    if (ADMIN_ONLY.some((p) => matches(route, p)))
        return role === 'Administrador' ? 'ok' : 'denied';
    // El panel y su API: editor y administrador (un cliente no entra, ni por la página ni por la API).
    if (matches(route, '/admin') || matches(route, '/api/admin'))
        return role === 'Cliente' ? 'denied' : 'ok';
    return 'ok';
}

/**
 * Decide si hay que mandar a la verificación de edad (RNF3). Quien tiene la cookie o una sesión
 * ya la dio (al registrarse). Lo usa el middleware antes de `checkAccess`.
 * @param path Ruta de la petición.
 * @param hasCookie `true` si trae la cookie `age_verified`.
 * @param hasSession `true` si hay sesión iniciada.
 */
export function needsAgeGate(path: string, hasCookie: boolean, hasSession: boolean): boolean {
    if (hasCookie || hasSession) return false;
    return !AGE_GATE_EXEMPT.some((p) => matches(path, p));
}
