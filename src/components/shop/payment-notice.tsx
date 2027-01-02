import * as React from 'react';
import { Alert } from '@/components/ui/alert';

/** Propiedades de `PaymentNotice`. */
interface PaymentNoticeProps {
    /** Título del aviso (14 px, semibold, del color del tipo). */
    title: React.ReactNode;
    /** Descripción opcional bajo el título (12 px). */
    children?: React.ReactNode;
    className?: string;
}

/**
 * Aviso ámbar pequeño de Pago (Figma: `Alert size=sm type=warning`): lo usan el aviso de "Pendiente
 * de pago" de la transferencia y la nota "No se ha realizado ningún cargo." del resumen.
 *
 * Es información estática, no una incidencia: lleva `role="note"` en lugar del `alert` que pone
 * el `Alert` a los de tipo `warning`, para que no se anuncie de golpe al aparecer.
 *
 * @example
 * <PaymentNotice title="No se ha realizado ningún cargo." />
 */
export function PaymentNotice({ title, children, className }: PaymentNoticeProps) {
    return (
        <Alert type="warning" size="sm" role="note" title={title} className={className}>
            {children}
        </Alert>
    );
}
