import Link from 'next/link';
import { AdminRowMenu } from '@/components/admin/admin-row-menu';
import { OrderStatusBadge } from '@/components/orders/order-status-badge';
import {
    Table,
    TableActionsCol,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { customerLabel } from '@/lib/admin/dashboard';
import type { AdminOrdersPage } from '@/lib/db/admin-orders';
import { formatShortDate } from '@/lib/orders/dates';
import { orderNumber } from '@/lib/orders/format';
import { ORDER_STATUS, type OrderStatus } from '@/lib/orders/status';
import { formatEuros } from '@/lib/utils';

/**
 * Tabla de pedidos del panel (Figma: orders-list): ID, Cliente, Fecha, Total, Estado y Acciones, con
 * las columnas de 120 / resto / 160 / 140 / 200 / 100 px. El número de pedido lleva al detalle. Solo un pedido
 * Entregado con factura tiene dos acciones y lleva menú ⋯ («Ver» y «Factura»); si ninguno de la
 * página lo está, no hay columna «Acciones» (un pedido nunca se borra). Si no cabe, se desplaza con
 * el ID y las Acciones fijos.
 *
 * @param props.rows - Los pedidos de la página (`getAdminOrdersPage`).
 */
export function AdminOrdersTable({ rows }: { rows: AdminOrdersPage['items'] }) {
    /** Nombre que se muestra del cliente del pedido. */
    const customer = (row: AdminOrdersPage['items'][number]) =>
        customerLabel(row.customerName, row.customerLastName, row.customerEmail);
    /** Solo los pedidos entregados con número de factura la tienen descargable. */
    const hasInvoice = (row: AdminOrdersPage['items'][number]) =>
        row.status === ORDER_STATUS.DELIVERED && row.invoiceNumber !== null;
    const hasMenus = rows.some(hasInvoice);
    return (
        <Table size="xs" className="min-w-225 table-fixed">
            <colgroup>
                <col className="w-28 md:w-32" />
                <col />
                <col className="w-40" />
                <col className="w-35" />
                <col className="w-50" />
                {hasMenus && <TableActionsCol />}
            </colgroup>
            <TableHeader>
                <TableRow className="bg-inherit hover:bg-inherit">
                    <TableHead sticky="left">ID</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead align="right">Total</TableHead>
                    <TableHead align="center">Estado</TableHead>
                    {hasMenus && (
                        <TableHead sticky="right" align="right">
                            Acciones
                        </TableHead>
                    )}
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row) => (
                    <TableRow key={row.id}>
                        <TableCell sticky="left" className="font-semibold">
                            <Link
                                href={`/admin/pedidos/${row.id}`}
                                aria-label={`Ver pedido ${orderNumber(row.id)}`}
                                className="hover:underline max-md:inline-flex max-md:min-h-control-lg max-md:items-center"
                            >
                                #{orderNumber(row.id)}
                            </Link>
                        </TableCell>
                        <TableCell className="truncate">{customer(row)}</TableCell>
                        <TableCell>{formatShortDate(row.createdAt)}</TableCell>
                        <TableCell align="right">{formatEuros(row.total)}</TableCell>
                        <TableCell align="center">
                            <OrderStatusBadge status={row.status as OrderStatus} variant="subtle" />
                        </TableCell>
                        {hasMenus && (
                            <TableCell sticky="right" align="right">
                                {hasInvoice(row) && (
                                    <AdminRowMenu
                                        name={orderNumber(row.id)}
                                        primary={{
                                            label: 'Ver',
                                            href: `/admin/pedidos/${row.id}`,
                                        }}
                                        extra={[
                                            {
                                                label: 'Factura',
                                                href: `/api/admin/pedidos/${row.id}/factura`,
                                                file: true,
                                            },
                                        ]}
                                    />
                                )}
                            </TableCell>
                        )}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
