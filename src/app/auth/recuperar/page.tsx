import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-shell';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';

export const metadata: Metadata = {
    title: 'Recuperar contraseña | Pago de Jotrón',
};

/** Pide el enlace para restablecer la contraseña (CU16). */
export default function ForgotPasswordPage() {
    return (
        <AuthShell image="/images/auth/forgot-bg.png" divider>
            <ForgotPasswordForm />
        </AuthShell>
    );
}
