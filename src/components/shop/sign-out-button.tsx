'use client';

import { NavbarItem } from '@/components/ui/navbar';
import { useSignOut } from '@/components/shop/use-sign-out';

/**
 * "Cerrar sesión" de la cabecera, en el sitio de "Iniciar sesión" cuando hay sesión (solo
 * escritorio; en móvil lo lleva `MobileMenu`). El cierre (carrito incluido) está en `useSignOut`,
 * que comparten.
 *
 * @example
 * <SignOutButton />
 */
export function SignOutButton() {
    const { pending, handleSignOut } = useSignOut();

    return (
        <NavbarItem asChild className="hidden lg:inline-flex">
            <button type="button" onClick={handleSignOut} disabled={pending}>
                Cerrar sesión
            </button>
        </NavbarItem>
    );
}
