'use client';

import { useEffect, useRef } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { PICKUP_POINT } from '@/lib/pickup';

/** Estilo público de OpenFreeMap (sin clave). */
const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

/**
 * Mapa con la ubicación de la bodega (Figma: Map Section), con MapLibre y las teselas de
 * OpenFreeMap. La librería se carga solo en el navegador. Sin WebGL queda el enlace de debajo.
 *
 * @example
 * <WineryMap />
 */
export function WineryMap() {
    const container = useRef<HTMLDivElement>(null);
    const { lat, lng } = PICKUP_POINT.coordinates;

    useEffect(() => {
        let remove: (() => void) | undefined;
        let cancelled = false;
        import('maplibre-gl')
            .then(({ default: maplibre }) => {
                if (cancelled || !container.current) return;
                const map = new maplibre.Map({
                    container: container.current,
                    style: MAP_STYLE,
                    center: [lng, lat],
                    zoom: 12,
                    // Que la rueda y un dedo sigan desplazando la página.
                    cooperativeGestures: true,
                    locale: {
                        'CooperativeGesturesHandler.WindowsHelpText':
                            'Pulsa Ctrl y gira la rueda para acercar el mapa',
                        'CooperativeGesturesHandler.MacHelpText':
                            'Pulsa ⌘ y gira la rueda para acercar el mapa',
                        'CooperativeGesturesHandler.MobileHelpText':
                            'Usa dos dedos para mover el mapa',
                    },
                });
                map.addControl(new maplibre.NavigationControl({ showCompass: false }));
                new maplibre.Marker({ color: 'var(--foreground)' })
                    .setLngLat([lng, lat])
                    .addTo(map);
                remove = () => map.remove();
            })
            .catch((error) => console.error('No se pudo cargar el mapa', error));
        return () => {
            cancelled = true;
            remove?.();
        };
    }, [lat, lng]);

    return (
        <section aria-label="Ubicación de la bodega" className="relative bg-muted">
            <div ref={container} className="h-100 w-full" />
            <a
                href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=14/${lat}/${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-4 left-4 inline-flex rounded-sm bg-background px-3 py-2 text-sm font-medium underline max-md:min-h-control-lg max-md:items-center"
            >
                Abrir en OpenStreetMap
            </a>
        </section>
    );
}
