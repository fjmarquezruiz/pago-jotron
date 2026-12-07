import type { Metadata } from 'next';
import Link from 'next/link';
import { BackButton } from '@/components/shop/back-button';
import { ErrorScreen } from '@/components/shop/error-screen';
import { SiteFooter } from '@/components/shop/site-footer';
import { SiteHeader } from '@/components/shop/site-header';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
    title: 'Acceso denegado | Pago de Jotrón',
};

/** Destino del middleware cuando el rol de la sesión no basta para entrar (Figma: error-403, RF1). */
export default function AccessDeniedPage() {
    return (
        <ErrorScreen
            header={<SiteHeader />}
            footer={<SiteFooter />}
            code="403"
            title="Acceso denegado"
            description="No tienes permiso para ver esta página. Si crees que es un error, inicia sesión con otra cuenta."
            actions={
                <>
                    <BackButton variant="ghost">Volver atrás</BackButton>
                    <Button asChild>
                        <Link href="/">Ir a la portada</Link>
                    </Button>
                </>
            }
        />
    );
}
