'use client';

import * as React from 'react';
import Link from 'next/link';
import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { TextLink } from '@/components/ui/link';
import { consentCookie, OPEN_SETTINGS_EVENT, readConsent } from '@/lib/cookies/consent';

/** Qué parte del aviso de cookies se ve. */
type View = 'hidden' | 'banner' | 'settings';

/** Categoría de la configuración: casilla, nombre y explicación. */
function Category({
    id,
    label,
    children,
    ...checkbox
}: { label: string; children: React.ReactNode } & React.ComponentProps<typeof Checkbox>) {
    return (
        <div>
            <div className="flex min-h-6 items-center gap-gap-xs">
                <Checkbox id={id} size="md" aria-describedby={`${id}-info`} {...checkbox} />
                <label htmlFor={id} className="text-sm font-medium">
                    {label}
                </label>
            </div>
            <p id={`${id}-info`} className="ps-7 text-xs text-muted-foreground">
                {children}
            </p>
        </div>
    );
}

/**
 * Banner de cookies (Figma: cookie-banner y cookie-banner-config, RNF7). Sale mientras no haya una
 * decisión de la versión actual y se vuelve a abrir en la configuración con el evento
 * `OPEN_SETTINGS_EVENT` (pie de página). "Aceptar todo" y "Rechazar todo" tienen el mismo estilo.
 *
 * Se decide en el navegador, tras montar: leer la cookie en el layout haría dinámicas todas las
 * páginas.
 *
 * @example
 * <CookieBanner />
 */
export function CookieBanner() {
    const [view, setView] = React.useState<View>('hidden');
    const [analytics, setAnalytics] = React.useState(false);

    React.useEffect(() => {
        if (!readConsent(document.cookie)) setView('banner');
        /** Abre los ajustes con lo que el usuario ya había elegido. */
        const open = () => {
            setAnalytics(readConsent(document.cookie)?.analytics ?? false);
            setView('settings');
        };
        window.addEventListener(OPEN_SETTINGS_EVENT, open);
        return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
    }, []);

    // El aviso es fijo: mientras está abierto, la página deja debajo un hueco de su alto para que se
    // pueda llegar a los enlaces del pie.
    const [banner, setBanner] = React.useState<HTMLElement | null>(null);
    React.useEffect(() => {
        if (!banner) return;
        const observer = new ResizeObserver(() => {
            const gap = parseFloat(getComputedStyle(banner).bottom) || 0;
            document.body.style.paddingBottom = `${banner.offsetHeight + gap * 2}px`;
        });
        observer.observe(banner);
        return () => {
            observer.disconnect();
            document.body.style.paddingBottom = '';
        };
    }, [banner]);

    if (view === 'hidden') return null;

    /** Guarda la decisión sobre las cookies. */
    const decide = (value: boolean) => {
        document.cookie = consentCookie({ analytics: value }, location.protocol === 'https:');
        setView('hidden');
    };
    const settings = view === 'settings';

    return (
        <section
            ref={setBanner}
            aria-labelledby="cookie-banner-title"
            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-h-[calc(100dvh-2rem)] max-w-9xl flex-col gap-6 overflow-y-auto rounded-sm border bg-card p-6 text-foreground shadow-lg lg:bottom-11"
        >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
                <div className="flex max-w-200 items-center gap-5">
                    <span className="hidden rounded-full bg-brand-subtle p-3 text-brand sm:block">
                        <Settings aria-hidden="true" className="size-5" />
                    </span>
                    <div className="flex flex-col gap-1">
                        <h2 id="cookie-banner-title" className="text-base font-medium">
                            Valoramos tu privacidad
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            {settings ? (
                                'Elige qué cookies aceptas. Puedes cambiarlo cuando quieras desde el pie de página.'
                            ) : (
                                <>
                                    Usamos cookies para que la tienda funcione y, si lo aceptas,
                                    para analizar nuestro tráfico. Al hacer clic en &quot;Aceptar
                                    todo&quot;, aceptas el uso de cookies. Lee nuestra{' '}
                                    <TextLink asChild variant="brand" size="xs">
                                        <Link href="/privacidad">Política de privacidad</Link>
                                    </TextLink>
                                    .
                                </>
                            )}
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:justify-end">
                    {!settings && (
                        <Button variant="ghost" size="sm" onClick={() => setView('settings')}>
                            Configuración de cookies
                        </Button>
                    )}
                    <Button variant="brand" size="sm" onClick={() => decide(false)}>
                        Rechazar todo
                    </Button>
                    {settings && (
                        <Button variant="outline" size="sm" onClick={() => decide(analytics)}>
                            Guardar preferencias
                        </Button>
                    )}
                    <Button variant="brand" size="sm" onClick={() => decide(true)}>
                        Aceptar todo
                    </Button>
                </div>
            </div>

            {settings && (
                <div className="grid gap-4 sm:grid-cols-2 lg:px-16">
                    <Category id="cookies-necessary" label="Necesarias" checked aria-disabled>
                        <strong className="font-semibold">Siempre activas.</strong>
                        <br />
                        Hacen que la tienda funcione: sesión, carrito y verificación de edad.
                    </Category>
                    <Category
                        id="cookies-analytics"
                        label="Análisis"
                        checked={analytics}
                        onCheckedChange={(checked) => setAnalytics(checked === true)}
                    >
                        Nos ayudan a saber cómo se usa la web para mejorarla.
                    </Category>
                </div>
            )}
        </section>
    );
}
