import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { CookieBanner } from '@/components/legal/cookie-banner';
import { CartHydrator } from '@/components/shop/cart-hydrator';
import { Toaster } from '@/components/ui/toast';
import './globals.css';

/** Funnel Display: fuente de los titulares grandes (3xl en adelante). */
const funnelDisplay = localFont({
    src: '../../node_modules/@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2',
    variable: '--font-funnel-display',
    weight: '300 800',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'Pago de Jotrón',
    description: 'Vinos, pasas y visitas de la Bodega Pago de Jotrón y otras bodegas andaluzas.',
    // Es una demo: pedimos a los buscadores que no la indexen.
    robots: { index: false, follow: false },
};

/**
 * Layout raíz: carga las tres familias tipográficas del sistema de diseño, recupera el carrito
 * guardado en el navegador (`CartHydrator`), monta el contenedor de toasts y el banner
 * de cookies.
 */
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="es"
            className={`${GeistSans.variable} ${GeistMono.variable} ${funnelDisplay.variable}`}
        >
            <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
                <CookieBanner />
                {children}
                <CartHydrator />
                <Toaster />
            </body>
        </html>
    );
}
