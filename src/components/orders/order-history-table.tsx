import Link from 'next/link';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableActionsCol,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatShortDate } from '@/lib/orders/dates';
import { orderNumber } from '@/lib/orders/format';
import type { OrderStatus } from '@/lib/orders/status';
import { formatEuros } from '@/lib/utils';
import { OrderStatusBadge } from './order-status-badge';

/** Un pedido del historial, como lo devuelve `getUserOrdersPage`. */
export interface OrderHistoryRow {
    id: number;
    /** `datetime` de la BD (UTC). */
    createdAt: string;
    /** Importe decimal (`'189.00'`). */
    total: string;
    status: string;
}

/**
 * Tabla del historial de pedidos (Figma: account-order-history): ID del pedido (`#PJ-4501`), Fecha,
 * Total, Estado con su `OrderStatusBadge` y Acciones (el ojo lleva al detalle). Fecha, Total
 * y Estado se reparten el ancho. Con la cabecera en `muted` y solo el borde de arriba y de abajo, como en el diseño.
 * Si no cabe, se desplaza con el ID y las Acciones fijos.
 *
 * @param props.rows - Los pedidos de la página, del más reciente al más antiguo.
 *
 * @example
 * <OrderHistoryTable rows={[{ id: 4501, createdAt: '2025-07-10 08:00:00', total: '189.00', status: 'Entregado' }]} />
 */
export function OrderHistoryTable({ rows }: { rows: readonly OrderHistoryRow[] }) {
    return (
        <div className="border-y">
            <Table bordered={false} className="min-w-160 table-fixed">
                <colgroup>
                    <col className="w-32" />
                    <col />
                    <col />
                    <col />
                    <TableActionsCol />
                </colgroup>
                <TableHeader>
                    <TableRow className="hover:bg-background">
                        <TableHead sticky="left" className="h-control-xs">
                            ID del pedido
                        </TableHead>
                        <TableHead className="h-control-xs">Fecha</TableHead>
                        <TableHead className="h-control-xs" align="right">
                            Total
                        </TableHead>
                        <TableHead className="h-control-xs" align="center">
                            Estado
                        </TableHead>
                        <TableHead sticky="right" className="h-control-xs" align="right">
                            Acciones
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map(({ id, createdAt, total, status }) => (
                        <TableRow key={id}>
                            <TableCell sticky="left">#{orderNumber(id)}</TableCell>
                            <TableCell>{formatShortDate(createdAt)}</TableCell>
                            <TableCell numeric>{formatEuros(total)}</TableCell>
                            <TableCell align="center">
                                <OrderStatusBadge status={status as OrderStatus} />
                            </TableCell>
                            <TableCell sticky="right" align="right">
                                <Button asChild variant="ghost" size="icon-xxs">
                                    <Link
                                        href={`/pedidos/${id}`}
                                        aria-label={`Ver pedido ${orderNumber(id)}`}
                                    >
                                        <Eye />
                                    </Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
