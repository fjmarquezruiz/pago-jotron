import { ProductPlaceholder } from '@/components/shop/product-placeholder';
import { Badge } from '@/components/ui/badge';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatCents, lineTotalCents, priceToCents } from '@/lib/cart/totals';
import type { OrderDetailLine } from '@/lib/orders/detail';

/**
 * Artículos del pedido (Figma: Order Items Section): título con el número de líneas y tabla
 * Producto / Cant. / Precio / Total, con la foto, el nombre, la D.O. y la añada. El precio es el
 * guardado en el pedido, no el vigente.
 *
 * @param props.lines - Las líneas del pedido.
 *
 * @example
 * <OrderDetailLines lines={detail.lines} />
 */
export function OrderDetailLines({ lines }: { lines: OrderDetailLine[] }) {
    return (
        <section aria-labelledby="order-lines-title" className="flex min-w-0 flex-col gap-gap-md">
            <h2 id="order-lines-title" className="text-base font-medium">
                Artículos del pedido ({lines.length})
            </h2>
            <Table bordered={false} className="min-w-140 border-y">
                <TableHeader>
                    <TableRow>
                        <TableHead className="h-auto py-inset-sm">Producto</TableHead>
                        <TableHead align="right" className="h-auto py-inset-sm">
                            Cant.
                        </TableHead>
                        <TableHead align="right" className="h-auto w-25 py-inset-sm">
                            Precio
                        </TableHead>
                        <TableHead align="right" className="h-auto w-25 py-inset-sm">
                            Total
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {lines.map((line) => (
                        <TableRow key={line.variantId}>
                            <TableCell className="h-26 px-4 py-3">
                                <div className="flex items-center gap-4">
                                    <div className="relative size-20 shrink-0 overflow-hidden rounded-sm bg-muted">
                                        {line.image ? (
                                            <CloudinaryImage
                                                src={line.image}
                                                alt=""
                                                fill
                                                sizes="80px"
                                                className="object-contain"
                                            />
                                        ) : (
                                            <ProductPlaceholder unit={line.capacityUnit} />
                                        )}
                                    </div>
                                    <div className="flex min-w-0 flex-col gap-1">
                                        <p className="text-sm font-medium">{line.name}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {line.originName}
                                        </p>
                                        {line.vintage !== null && (
                                            <Badge tone="neutral">{line.vintage}</Badge>
                                        )}
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell numeric>{line.quantity}</TableCell>
                            <TableCell numeric>
                                {formatCents(priceToCents(line.unitPrice))}
                            </TableCell>
                            <TableCell numeric emphasis>
                                {formatCents(lineTotalCents(line.unitPrice, line.quantity))}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </section>
    );
}
