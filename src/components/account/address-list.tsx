'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, SquarePen, Trash2 } from 'lucide-react';
import { AddressDialog } from '@/components/account/address-dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogBody,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { deleteAddressRequest } from '@/lib/account/address-form';
import { formatCityLine, formatPhone, formatStreetLine } from '@/lib/checkout/address';
import type { UserAddress } from '@/lib/db/queries';

/** Propiedades de `AddressList`. */
interface AddressListProps {
    /** Direcciones vigentes de la cuenta. */
    addresses: readonly UserAddress[];
    /** Nombre y apellidos de la cuenta, destinatario de las direcciones nuevas. */
    recipientName: string;
    /** Teléfono de Datos personales, el que traen las direcciones nuevas; `null` si no hay. */
    defaultPhone: string | null;
}

/**
 * Rejilla de direcciones de la cuenta (Figma: account-addresses): una tarjeta por dirección, con la
 * insignia del tipo, editar y eliminar, y al final la tarjeta discontinua "Añadir nueva
 * dirección". Editar y añadir abren `AddressDialog`; eliminar pide confirmación y da de baja la
 * dirección (los pedidos antiguos conservan la suya).
 *
 * @example
 * <AddressList addresses={addresses} recipientName="Juan Moreno" defaultPhone="600123456" />
 */
export function AddressList({ addresses, recipientName, defaultPhone }: AddressListProps) {
    const router = useRouter();
    const [editing, setEditing] = useState<UserAddress | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [toDelete, setToDelete] = useState<UserAddress | null>(null);
    const [deleting, setDeleting] = useState(false);

    /** Abre el diálogo para crear una dirección o editar la indicada. */
    function openDialog(address: UserAddress | null) {
        setEditing(address);
        setDialogOpen(true);
    }

    /** Borra la dirección elegida. */
    async function confirmDelete(event: React.MouseEvent) {
        // Radix cierra el diálogo al pulsar la acción: se cierra solo cuando acaba.
        event.preventDefault();
        if (!toDelete || deleting) return;
        setDeleting(true);
        const outcome = await deleteAddressRequest(toDelete.id);
        setDeleting(false);

        if (outcome.kind === 'ok' || outcome.kind === 'missing') {
            if (outcome.kind === 'ok') toast.success('Dirección eliminada');
            else toast.error('Esa dirección ya no existe. Actualizamos la lista.');
            setToDelete(null);
            router.refresh();
        } else if (outcome.kind === 'unauthorized') {
            router.push('/auth/login?callbackUrl=%2Fcuenta%2Fdirecciones');
        } else {
            toast.error('No se ha podido eliminar la dirección. Inténtalo de nuevo.');
        }
    }

    return (
        <>
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {addresses.map((address) => (
                    <li
                        key={address.id}
                        className="flex min-w-0 flex-col gap-4 rounded-xl border border-border p-6"
                    >
                        <div className="flex items-center justify-between">
                            <Badge tone="neutral" variant="solid" size="sm">
                                {address.addressType}
                            </Badge>
                            <div className="flex gap-2">
                                <IconButton
                                    variant="ghost"
                                    size="xs"
                                    aria-label={`Editar la dirección ${formatStreetLine(address)}`}
                                    onClick={() => openDialog(address)}
                                    className="[&_svg]:size-3.5"
                                >
                                    <SquarePen aria-hidden="true" />
                                </IconButton>
                                <IconButton
                                    variant="ghost"
                                    size="xs"
                                    aria-label={`Eliminar la dirección ${formatStreetLine(address)}`}
                                    onClick={() => setToDelete(address)}
                                    className="[&_svg]:size-3.5"
                                >
                                    <Trash2 aria-hidden="true" />
                                </IconButton>
                            </div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <p className="text-base font-medium">{address.recipientName}</p>
                            <div className="text-sm text-muted-foreground">
                                <p>{formatStreetLine(address)}</p>
                                <p>{formatCityLine(address)}</p>
                                <p>{address.country}</p>
                            </div>
                        </div>
                        <p className="text-xs font-medium text-muted-foreground">
                            T: {formatPhone(address.phone)}
                        </p>
                    </li>
                ))}
                <li className="relative flex min-h-54 min-w-0 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border p-6 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring">
                    <IconButton
                        variant="ghost"
                        size="lg"
                        aria-label="Añadir nueva dirección"
                        onClick={() => openDialog(null)}
                        // El botón cubre toda la tarjeta; el foco lo pinta la tarjeta (`has-[:focus-visible]`).
                        className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none"
                    >
                        <Plus aria-hidden="true" />
                    </IconButton>
                    <p aria-hidden="true" className="text-base font-medium text-muted-foreground">
                        Añadir nueva dirección
                    </p>
                </li>
            </ul>

            <AddressDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                address={editing}
                recipientName={recipientName}
                defaultPhone={defaultPhone}
            />

            <AlertDialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar esta dirección?</AlertDialogTitle>
                    </AlertDialogHeader>
                    <AlertDialogBody>
                        <AlertDialogDescription>
                            {toDelete
                                ? `${formatStreetLine(toDelete)}, ${formatCityLine(toDelete)}. `
                                : ''}
                            Tus pedidos anteriores conservan la dirección con la que se hicieron.
                        </AlertDialogDescription>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            tone="danger"
                            disabled={deleting}
                            onClick={confirmDelete}
                        >
                            Eliminar dirección
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
