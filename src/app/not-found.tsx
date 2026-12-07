import type { Metadata } from 'next';
import Link from 'next/link';
import { BackButton } from '@/components/shop/back-button';
import { ErrorScreen } from '@/components/shop/error-screen';
import { SiteFooter } from '@/components/shop/site-footer';
import { SiteHeader } from '@/components/shop/site-header';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Página no encontrada | Pago de Jotrón' };

/** 404 de la tienda (Figma: error-404): cualquier dirección que no existe. */
export default function NotFound() {
    return (
        <ErrorScreen
            header={<SiteHeader />}
            footer={<SiteFooter />}
            code="404"
            title="Página no encontrada"
            description="La página que buscas no existe, ha sido eliminada o ha cambiado de ubicación de forma permanente."
            actions={
                <>
                    <BackButton variant="ghost">Volver atrás</BackButton>
                    <Button asChild>
                        <Link href="/la-bodega">Ir a la bodega</Link>
                    </Button>
                </>
            }
        />
    );
}
