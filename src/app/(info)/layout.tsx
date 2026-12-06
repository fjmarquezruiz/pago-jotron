import { SiteFooter } from '@/components/shop/site-footer';

/**
 * Marco de las páginas informativas: el pie abajo. La cabecera la pone cada página, porque
 * contacto y la bodega la superponen a la foto y las preguntas frecuentes no.
 */
export default function InfoLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            {children}
            <SiteFooter />
        </>
    );
}
