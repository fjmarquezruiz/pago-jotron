import { describe, expect, it } from 'vitest';
import { checkAccess, isPublicPath, needsAgeGate } from './access';

describe('isPublicPath', () => {
    it('reconoce las rutas públicas', () => {
        expect(isPublicPath('/')).toBe(true);
        expect(isPublicPath('/productos/fino')).toBe(true);
        expect(isPublicPath('/carrito')).toBe(true);
        expect(isPublicPath('/ayuda')).toBe(true);
        expect(isPublicPath('/contacto')).toBe(true);
        expect(isPublicPath('/la-bodega')).toBe(true);
        expect(isPublicPath('/preguntas-frecuentes')).toBe(true);
        expect(isPublicPath('/api/contacto')).toBe(true);
        expect(isPublicPath('/api/auth/session')).toBe(true);
        expect(isPublicPath('/api/carrito/lineas')).toBe(true);
    });

    it('no confunde prefijos parecidos', () => {
        expect(isPublicPath('/productosx')).toBe(false);
        expect(isPublicPath('/carritox')).toBe(false);
        expect(isPublicPath('/checkout')).toBe(false);
        expect(isPublicPath('/api/carritox')).toBe(false);
        expect(isPublicPath('/admin')).toBe(false);
    });
});

describe('checkAccess', () => {
    it.each([
        ['/', null, 'ok'],
        ['/cuenta', null, 'login'],
        ['/cuenta', 'Cliente', 'ok'],
        ['/admin', 'Cliente', 'denied'],
        ['/admin/productos', 'Editor', 'ok'],
        ['/admin/usuarios', 'Editor', 'denied'],
        ['/admin/usuarios', 'Administrador', 'ok'],
        ['/admin/envios', 'Editor', 'denied'],
        ['/admin/envios', 'Administrador', 'ok'],
        ['/api/admin/envios', 'Editor', 'denied'],
        ['/api/admin/envios/3', 'Administrador', 'ok'],
        ['/api/admin/usuarios', 'Editor', 'denied'],
        ['/api/admin/auditoria', 'Editor', 'denied'],
        ['/api/admin/productos', 'Editor', 'ok'],
        ['/api/admin/productos', 'Cliente', 'denied'],
        // Lo que no es una página privada ni de la API pasa y acaba en el 404.
        ['/productosx', null, 'ok'],
        ['/no-existe', null, 'ok'],
        ['/cuentax', null, 'ok'],
        ['/api/no-existe', null, 'login'],
        ['/cuenta/pedidos', null, 'login'],
        ['/pedidos/3', null, 'login'],
        ['/admin/no-existe', null, 'login'],
        // Escrita de otra forma sigue protegida.
        ['/%61dmin', null, 'login'],
        ['/Checkout', null, 'login'],
        ['//cuenta', null, 'login'],
        ['/SISTEMA-DISENO', 'Cliente', 'denied'],
        ['/%E0%A4%A', null, 'ok'],
        ['/sistema-diseno', null, 'login'],
        ['/sistema-diseno', 'Cliente', 'denied'],
        ['/sistema-diseno', 'Editor', 'denied'],
        ['/sistema-diseno', 'Administrador', 'ok'],
        ['/api/admin/pedidos/4/estado', 'Administrador', 'ok'],
        ['/api/admin/pedidos/4/estado', 'Editor', 'denied'],
        ['/api/admin/pedidos/4/estado', 'Cliente', 'denied'],
        ['/api/admin/pedidos/4/estado', null, 'login'],
        ['/verificar-edad', null, 'ok'],
        ['/api/verificar-edad', null, 'ok'],
        ['/api/cron/bloquear-pedidos', null, 'ok'],
        ['/api/carrito/lineas', null, 'ok'],
        ['/carrito', null, 'ok'],
        ['/checkout', null, 'login'],
        ['/checkout', 'Cliente', 'ok'],
        ['/aviso-legal', null, 'ok'],
        ['/condiciones', null, 'ok'],
        ['/privacidad', null, 'ok'],
        ['/cookies', null, 'ok'],
    ] as const)('%s con %s → %s', (path, role, expected) => {
        expect(checkAccess(path, role)).toBe(expected);
    });
});

describe('needsAgeGate', () => {
    it.each([
        ['/', false, false, true],
        ['/ayuda', false, false, false],
        ['/productos/fino', false, false, true],
        ['/carrito', false, false, true],
        ['/carrito', true, false, false],
        ['/cuenta', false, false, true],
        ['/admin', false, false, true],
        ['/', true, false, false],
        ['/productos/fino', true, false, false],
        ['/', false, true, false],
        ['/admin', false, true, false],
        ['/verificar-edad', false, false, false],
        ['/auth/login', false, false, false],
        ['/auth/registro', false, false, false],
        ['/api/auth/session', false, false, false],
        ['/api/verificar-edad', false, false, false],
        ['/api/productos', false, false, false],
        ['/aviso-legal', false, false, false],
        ['/condiciones', false, false, false],
        ['/privacidad', false, false, false],
        ['/cookies', false, false, false],
        ['/privacidadx', false, false, true],
        ['/apix', false, false, true],
    ] as const)('%s (cookie: %s, sesión: %s) → %s', (path, hasCookie, hasSession, expected) => {
        expect(needsAgeGate(path, hasCookie, hasSession)).toBe(expected);
    });
});
