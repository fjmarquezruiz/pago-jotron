'use client';

import { OPEN_SETTINGS_EVENT } from '@/lib/cookies/consent';

/**
 * Botón del pie que vuelve a abrir la configuración de cookies (no está en Figma).
 *
 * @param props.className - Clases para que se vea como los enlaces legales.
 */
export function CookieSettingsButton({ className }: { className?: string }) {
    return (
        <button
            type="button"
            className={className}
            onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
        >
            Configurar cookies
        </button>
    );
}
