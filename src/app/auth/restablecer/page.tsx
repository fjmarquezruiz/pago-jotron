import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthHeading, BackToLogin } from '@/components/auth/auth-heading';
import { AuthShell } from '@/components/auth/auth-shell';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';
import { Button } from '@/components/ui/button';
import { hashResetToken } from '@/lib/auth/reset-token';
import { isResetLinkValid } from '@/lib/db/password-reset';

export const metadata: Metadata = {
    title: 'Restablecer contraseña | Pago de Jotrón',
    // El token va en la URL: que no salga en la cabecera `Referer`.
    referrer: 'no-referrer',
};

/** Propiedades de ``. */
type Props = { searchParams: { token?: string | string[] } };

/** Contraseña nueva desde el enlace del correo (CU16), o aviso de que el enlace ya no sirve. */
export default async function ResetPasswordPage({ searchParams }: Props) {
    const { token } = searchParams;
    const valid = typeof token === 'string' && (await isResetLinkValid(hashResetToken(token)));

    return (
        <AuthShell image="reset-bg" divider>
            {valid ? (
                <>
                    <AuthHeading title="Establece una nueva contraseña">
                        Tu nueva contraseña debe tener al menos 8 caracteres, con mayúscula,
                        minúscula y número
                    </AuthHeading>
                    <ResetPasswordForm token={token} />
                </>
            ) : (
                <>
                    <AuthHeading title="El enlace ha caducado">
                        El enlace para restablecer la contraseña ya no es válido. Pide uno nuevo y
                        te lo enviaremos por correo.
                    </AuthHeading>
                    <Button asChild size="lg" variant="brand" className="w-full">
                        <Link href="/auth/recuperar">Pedir un enlace nuevo</Link>
                    </Button>
                </>
            )}
            <BackToLogin />
        </AuthShell>
    );
}
