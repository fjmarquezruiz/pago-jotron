import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountShell } from '@/components/account/account-shell';
import { DeleteAccountSection } from '@/components/account/delete-account-section';
import { PasswordForm } from '@/components/account/password-form';
import { PersonalDataForm } from '@/components/account/personal-data-form';
import { profileFormDefaults } from '@/lib/account/profile-form';
import { getSessionUserId } from '@/lib/auth/session';
import { getOpenOrder, getUserBirthDate } from '@/lib/db/account';
import { db } from '@/db';
import { getUserProfile } from '@/lib/db/queries';
import { openOrdersMessage } from '@/lib/users/delete-account';

/** Depende de la sesión: nunca se genera ni se guarda de antemano. */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Datos personales | Pago de Jotrón' };

/** Ruta de la página de datos personales. */
const PERSONAL_DATA_PATH = '/cuenta/datos-personales';

/**
 * Datos personales del cliente (Figma: account-personal-data, RF3): datos de contacto y fecha de
 * nacimiento, cambio de contraseña y eliminar cuenta. Es privada (el middleware protege `/cuenta`);
 * aquí se vuelve a comprobar la sesión y solo se leen los datos de esa cuenta.
 */
export default async function PersonalDataPage() {
    const userId = await getSessionUserId();
    if (userId === null)
        redirect(`/auth/login?callbackUrl=${encodeURIComponent(PERSONAL_DATA_PATH)}`);

    const [profile, birthDate, openOrder] = await Promise.all([
        getUserProfile(userId),
        getUserBirthDate(userId),
        getOpenOrder(db, userId),
    ]);
    if (profile === null || birthDate === null)
        redirect(`/auth/login?callbackUrl=${encodeURIComponent(PERSONAL_DATA_PATH)}`);

    return (
        <AccountShell
            current="datos"
            breadcrumb={[
                { label: 'Mi cuenta', href: '/cuenta/pedidos' },
                { label: 'Datos personales' },
            ]}
        >
            <div className="flex flex-col gap-20">
                <PersonalDataForm
                    email={profile.email}
                    birthDate={birthDate}
                    defaults={profileFormDefaults(profile)}
                />
                <PasswordForm />
                <DeleteAccountSection
                    blockedMessage={openOrder === null ? null : openOrdersMessage(openOrder)}
                />
            </div>
        </AccountShell>
    );
}
