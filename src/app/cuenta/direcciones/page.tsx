import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountShell } from '@/components/account/account-shell';
import { AddressList } from '@/components/account/address-list';
import { getSessionUserId } from '@/lib/auth/session';
import { getUserAddresses, getUserProfile } from '@/lib/db/queries';
import { ORDER_HISTORY_PATH } from '@/lib/orders/history-view';

/** Depende de la sesión: nunca se genera ni se guarda de antemano. */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Direcciones | Pago de Jotrón' };

/** Ruta de la página de direcciones. */
const ADDRESSES_PATH = '/cuenta/direcciones';

/**
 * Direcciones de la cuenta (Figma: account-addresses, RF3): una tarjeta por dirección vigente con
 * editar y eliminar, y la tarjeta para añadir otra. Es privada (el middleware protege `/cuenta`);
 * aquí se vuelve a comprobar la sesión y solo salen las direcciones de esa cuenta.
 */
export default async function AddressesPage() {
    const userId = await getSessionUserId();
    if (userId === null) redirect(`/auth/login?callbackUrl=${encodeURIComponent(ADDRESSES_PATH)}`);

    const [addresses, profile] = await Promise.all([
        getUserAddresses(userId),
        getUserProfile(userId),
    ]);
    const recipientName = [profile?.name, profile?.lastName].filter(Boolean).join(' ');

    return (
        <AccountShell
            current="direcciones"
            breadcrumb={[
                { label: 'Mi cuenta', href: ORDER_HISTORY_PATH },
                { label: 'Direcciones' },
            ]}
        >
            <h1 className="text-2xl font-medium">Direcciones</h1>
            <AddressList
                addresses={addresses}
                recipientName={recipientName}
                defaultPhone={profile?.phone ?? null}
            />
        </AccountShell>
    );
}
