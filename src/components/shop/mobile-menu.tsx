'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { ACCOUNT_ITEMS, type AccountSection } from '@/components/account/account-items';
import { CartCount } from '@/components/shop/cart-count';
import { useSignOut } from '@/components/shop/use-sign-out';
import { Button, IconButton } from '@/components/ui/button';
import { SOCIAL_LINKS } from '@/lib/social';
import { cn } from '@/lib/utils';

export interface MobileMenuProps {
    /** Enlaces principales ("Explorar"). */
    links: { label: string; href: string }[];
    /** `true` si hay sesión: sale "Mi cuenta" y "Cerrar sesión" en lugar de "Iniciar sesión". */
    signedIn: boolean;
    /** `true` si el usuario puede entrar en el panel de administración. */
    canOpenPanel: boolean;
    /** Sección de la cuenta que se marca como actual. */
    accountCurrent?: AccountSection;
}

/** Enlace del menú: 48 px centrado por debajo de `sm` y 36 px a la izquierda desde `sm`. */
const itemClass =
    'flex h-12 w-full cursor-pointer items-center justify-center rounded-sm text-base font-medium underline-offset-4 hover:underline aria-[current=page]:underline sm:h-9 sm:w-fit sm:justify-start sm:text-sm';

/** Título de columna: solo desde `sm`. */
const titleClass = 'hidden h-9 items-center text-sm font-semibold opacity-30 sm:flex';

/**
 * Menú móvil de la tienda (Figma: menu-mobile-open), por debajo de `lg`: por debajo de `sm` ocupa
 * toda la pantalla y desde `sm` solo el alto de su contenido, desde arriba. Va en
 * tema oscuro, con la misma barra de la cabecera (cerrar, logo y carrito). Por debajo de `sm` los
 * enlaces van centrados en una columna y abajo las redes; desde `sm`, en columnas con título
 * ("Explorar", "General" y, con sesión, "Mi cuenta"). Elegir un enlace lo cierra.
 *
 * @example
 * <MobileMenu links={mainLinks} signedIn={false} canOpenPanel={false} />
 */
export function MobileMenu({ links, signedIn, canOpenPanel, accountCurrent }: MobileMenuProps) {
    const { pending, handleSignOut } = useSignOut();

    /** Un enlace que además cierra el menú. */
    function item(label: string, href: string, current = false) {
        return (
            <Dialog.Close asChild key={label}>
                <Link href={href} aria-current={current ? 'page' : undefined} className={itemClass}>
                    {label}
                </Link>
            </Dialog.Close>
        );
    }

    const signOut = signedIn && (
        <button type="button" onClick={handleSignOut} disabled={pending} className={itemClass}>
            Cerrar sesión
        </button>
    );

    return (
        <Dialog.Root>
            <Dialog.Trigger asChild>
                <IconButton variant="ghost" aria-label="Abrir menú" className="lg:hidden">
                    <Menu className="size-4" />
                </IconButton>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Content
                    aria-describedby={undefined}
                    className="dark fixed inset-0 z-50 flex flex-col overflow-y-auto bg-muted px-6 text-foreground data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:bottom-auto sm:max-h-dvh lg:hidden"
                >
                    <Dialog.Title className="sr-only">Menú</Dialog.Title>
                    <div className="grid min-h-17 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-4 py-2.5">
                        <Dialog.Close asChild>
                            <IconButton
                                variant="ghost"
                                aria-label="Cerrar menú"
                                className="justify-self-start"
                            >
                                <X className="size-4" />
                            </IconButton>
                        </Dialog.Close>
                        <Image
                            src="/images/brand/logo-white.svg"
                            alt=""
                            width={201}
                            height={28}
                            className="hidden sm:block"
                        />
                        <Image
                            src="/images/brand/logo-mobile.svg"
                            alt=""
                            width={87}
                            height={48}
                            className="invert sm:hidden"
                        />
                        <Dialog.Close asChild>
                            <Link
                                href="/carrito"
                                className="justify-self-end text-sm font-medium underline-offset-4 hover:underline"
                            >
                                Carrito (<CartCount />)
                            </Link>
                        </Dialog.Close>
                    </div>

                    <nav
                        aria-label="Principal"
                        className={cn(
                            'flex flex-col items-center gap-4 pt-10 sm:grid sm:items-start sm:gap-x-8 sm:pt-20 sm:pb-12 md:gap-x-20',
                            signedIn ? 'sm:grid-cols-3' : 'sm:grid-cols-2',
                        )}
                    >
                        <div className="flex w-full flex-col sm:gap-1">
                            <p className={titleClass}>EXPLORAR</p>
                            {links.map(({ label, href }) => item(label, href))}
                        </div>
                        <div
                            className={cn(
                                'flex w-full flex-col border-t border-border pt-4 sm:gap-1 sm:border-0 sm:pt-0',
                                // Un cliente con sesión no tiene nada aquí por debajo de `sm`.
                                signedIn && !canOpenPanel && 'hidden sm:flex',
                            )}
                        >
                            <p className={titleClass}>GENERAL</p>
                            {canOpenPanel && item('Panel', '/admin')}
                            {signedIn ? (
                                <div className="hidden sm:block">{signOut}</div>
                            ) : (
                                <div className="mt-4 sm:mt-0">
                                    {item('Iniciar sesión', '/auth/login')}
                                </div>
                            )}
                        </div>
                        {signedIn && (
                            <div className="flex w-full flex-col py-6 sm:gap-1 sm:py-0">
                                <p className={titleClass}>MI CUENTA</p>
                                {ACCOUNT_ITEMS.map(({ section, label, href }) =>
                                    item(label, href, section === accountCurrent),
                                )}
                            </div>
                        )}
                    </nav>

                    <div className="mt-auto flex flex-col gap-4 pb-10 sm:hidden">
                        {signOut}
                        <ul className="flex justify-center gap-5 pt-6">
                            {SOCIAL_LINKS.map(({ label, href, icon }) => (
                                <li key={label}>
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="icon"
                                        className="size-control-lg"
                                    >
                                        <a
                                            href={href}
                                            aria-label={label}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Image src={icon} alt="" width={20} height={20} />
                                        </a>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
