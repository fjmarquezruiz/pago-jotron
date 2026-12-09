import Link from 'next/link';
import { AdminRowMenu } from '@/components/admin/admin-row-menu';
import { OrderStatusBadge } from '@/components/orders/order-status-badge';
import {
    Table,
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
 * página lo está, no hay columna «Acciones» (un pedido nunca se borra). En pantallas pequeñas cada pedido es una fila de lista.
 *
 * @param props.rows - Los pedidos de la página (`getAdminOrdersPage`).
 */
export function AdminOrdersTable({ rows }: { rows: AdminOrdersPage['items'] }) {
    const customer = (row: AdminOrdersPage['items'][number]) =>
        customerLabel(row.customerName, row.customerLastName, row.customerEmail);
    const hasInvoice = (row: AdminOrdersPage['items'][number]) =>
        row.status === ORDER_STATUS.DELIVERED && row.invoiceNumber !== null;
    const hasMenus = rows.some(hasInvoice);
    return (
        <>
            <ul className="flex flex-col rounded-sm border md:hidden">
                {rows.map((row) => (
                    <li key={row.id} className="border-b last:border-b-0">
                        <Link
                            href={`/admin/pedidos/${row.id}`}
                            aria-label={`Ver pedido ${orderNumber(row.id)}`}
                            className="flex flex-col gap-gap-xs p-inset-md text-xs transition-colors hover:bg-muted/50"
                        >
                            <span className="flex items-center justify-between gap-gap-sm">
                                <span className="font-semibold">#{orderNumber(row.id)}</span>
                                <OrderStatusBadge
                                    status={row.status as OrderStatus}
                                    variant="subtle"
                                />
                            </span>
                            <span className="text-muted-foreground">{customer(row)}</span>
                            <span className="flex items-center justify-between gap-gap-sm text-muted-foreground">
                                <span>{formatShortDate(row.createdAt)}</span>
                                <span className="font-medium text-foreground">
                                    {formatEuros(row.total)}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <div className="hidden md:block">
                <Table stacked size="xs" className="table-fixed">
                    <colgroup>
                        <col className="w-30" />
                        <col />
                        <col className="w-40" />
                        <col className="w-35" />
                        <col className="w-50" />
                        {hasMenus && <col className="w-25" />}
                    </colgroup>
                    <TableHeader>
                        <TableRow className="bg-transparent hover:bg-transparent">
                            <TableHead>ID</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Fecha</TableHead>
                            <TableHead align="right">Total</TableHead>
                            <TableHead align="center">Estado</TableHead>
                            {hasMenus && <TableHead align="right">Acciones</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.id}>
                                <TableCell label="ID" className="font-semibold">
                                    <Link
                                        href={`/admin/pedidos/${row.id}`}
                                        aria-label={`Ver pedido ${orderNumber(row.id)}`}
                                        className="hover:underline"
                                    >
                                        #{orderNumber(row.id)}
                                    </Link>
                                </TableCell>
                                <TableCell label="Cliente" className="truncate">
                                    {customer(row)}
                                </TableCell>
                                <TableCell label="Fecha">
                                    {formatShortDate(row.createdAt)}
                                </TableCell>
                                <TableCell label="Total" align="right">
                                    {formatEuros(row.total)}
                                </TableCell>
                                <TableCell label="Estado" align="center">
                                    <OrderStatusBadge
                                        status={row.status as OrderStatus}
                                        variant="subtle"
                                    />
                                </TableCell>
                                {hasMenus && (
                                    <TableCell label="Acciones" align="right">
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
            </div>
        </>
    );
}
