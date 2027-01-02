import { Alert } from '@/components/ui/alert';
import {
    cancelledNotice,
    ORDER_NOTICES,
    type OrderNoticeContent,
    type OrderNoticeKind,
} from '@/lib/orders/status-ui';
import { cn } from '@/lib/utils';

/** Propiedades de `OrderNotice`. */
type OrderNoticeProps = { className?: string } & (
    | {
          /** Qué aviso enseñar (`stepperProgress(...).notice`). */
          kind: Exclude<OrderNoticeKind, 'cancelled'>;
      }
    | {
          kind: 'cancelled';
          /** Quién lo anuló (`orders.cancelled_by`). */
          cancelledBy: 'Cliente' | 'Administrador' | null;
          /** `orders.payment_method`: con tarjeta, el aviso habla de la devolución. */
          paymentMethod: string;
      }
);

/**
 * Aviso sobre las líneas del pedido (Figma: Alert de account-order-pending-payment,
 * account-order-blocked y account-order-canceled): el título en negrita y el resto del texto, en la
 * misma línea y con el color del tipo. Pendiente de pago y Bloqueado son `warning`; Anulado, `error`.
 *
 * @param props.kind - `pending-payment`, `blocked` o `cancelled`; este último necesita además
 * `cancelledBy` y `paymentMethod`.
 *
 * @example
 * <OrderNotice kind="blocked" />
 * <OrderNotice kind="cancelled" cancelledBy="Cliente" paymentMethod="Tarjeta" />
 */
export function OrderNotice(props: OrderNoticeProps) {
    const { type, title, description }: OrderNoticeContent =
        props.kind === 'cancelled' ? cancelledNotice(props) : ORDER_NOTICES[props.kind];
    const color = type === 'error' ? 'text-destructive' : 'text-warning';
    return (
        <Alert type={type} size="sm" className={cn('text-sm', props.className)}>
            <p className={color}>
                <strong className="font-semibold">{title}</strong>
                {description && <span> {description}</span>}
            </p>
        </Alert>
    );
}
