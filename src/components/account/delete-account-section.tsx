'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, FieldControl, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { useSignOut } from '@/components/shop/use-sign-out';
import { deleteAccountRequest } from './delete-account-request';

/** Aviso cuando no hay pedidos en curso: lo que va a pasar al eliminar la cuenta. */
const FREE_MESSAGE =
    'Tu cuenta se desactivará, borraremos tu nombre, teléfono, NIF y correo, y no podrás volver a iniciar sesión. Conservamos tus pedidos y facturas.';

/** Palabra que hay que escribir para confirmar: la baja no se puede deshacer. */
const CONFIRM_WORD = 'ELIMINAR';

interface DeleteAccountSectionProps {
    /** Texto que explica por qué no se puede (hay un pedido en curso); `null` si se puede eliminar. */
    blockedMessage: string | null;
}

/**
 * Bloque "Eliminar cuenta" (Figma: delete-account-section): caja `destructive-subtle` con borde
 * `destructive`, título, aviso y el botón "Eliminar mi cuenta" a la derecha.
 *
 * - **Con un pedido en curso** (`blockedMessage`): el aviso lo explica y el botón no abre nada
 *   (`aria-disabled`, con el aspecto del diseño).
 * - **Sin pedidos en curso**: el botón abre la confirmación (con la forma del modal de cancelar
 *   pedido). Al confirmar pide `POST /api/cuenta/eliminar` y cierra la sesión (`useSignOut`).
 * - Si el servidor lo rechaza (409: pedido nuevo o último administrador), avisa con su mensaje.
 *
 * @example
 * <DeleteAccountSection blockedMessage={null} />
 */
export function DeleteAccountSection({ blockedMessage }: DeleteAccountSectionProps) {
    const { handleSignOut } = useSignOut();
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [typed, setTyped] = useState('');

    async function confirm(event: React.MouseEvent) {
        // Radix cierra el diálogo al pulsar la acción: se cierra solo cuando acaba.
        event.preventDefault();
        if (busy || typed !== CONFIRM_WORD) return;
        setBusy(true);
        const outcome = await deleteAccountRequest();
        if (outcome.kind === 'deleted') {
            toast.success('Tu cuenta se ha eliminado');
            await handleSignOut();
            return;
        }
        setBusy(false);
        if (outcome.kind === 'rejected') {
            setOpen(false);
            toast.error(outcome.message);
        } else toast.error('No se ha podido eliminar la cuenta. Inténtalo de nuevo.');
    }

    return (
        <section
            aria-labelledby="delete-account-title"
            className="flex flex-col items-end gap-8 rounded-sm border border-destructive bg-destructive-subtle px-14 py-10"
        >
            <div className="flex w-full flex-col gap-3">
                <h2 id="delete-account-title" className="text-xl font-medium text-destructive">
                    Eliminar cuenta
                </h2>
                <p className="text-sm text-foreground">{blockedMessage ?? FREE_MESSAGE}</p>
            </div>
            {blockedMessage !== null ? (
                <Button variant="outline" aria-disabled="true">
                    Eliminar mi cuenta
                </Button>
            ) : (
                <AlertDialog
                    open={open}
                    onOpenChange={(next) => {
                        if (busy) return;
                        setOpen(next);
                        setTyped('');
                    }}
                >
                    <AlertDialogTrigger asChild>
                        <Button variant="outline">Eliminar mi cuenta</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="max-w-120 gap-0 rounded-sm p-0">
                        <AlertDialogHeader className="flex-row items-center justify-between border-b px-6 py-5">
                            <AlertDialogTitle className="text-base font-medium">
                                Eliminar cuenta
                            </AlertDialogTitle>
                            <AlertDialogCancel
                                aria-label="Cerrar"
                                disabled={busy}
                                className="size-control-xs border-0 p-0 text-foreground"
                            >
                                <X aria-hidden="true" className="size-4" />
                            </AlertDialogCancel>
                        </AlertDialogHeader>
                        <div className="flex flex-col gap-gap-sm px-6 py-6">
                            <p className="text-base font-medium">
                                ¿Seguro que quieres eliminar tu cuenta?
                            </p>
                            <AlertDialogDescription className="text-sm text-foreground">
                                {FREE_MESSAGE}
                            </AlertDialogDescription>
                            <Field>
                                <FieldLabel>Escribe {CONFIRM_WORD} para confirmar</FieldLabel>
                                <FieldControl>
                                    <Input
                                        autoComplete="off"
                                        value={typed}
                                        onChange={(event) => setTyped(event.target.value)}
                                    />
                                </FieldControl>
                            </Field>
                        </div>
                        <AlertDialogFooter className="flex-row justify-end border-t px-6 py-5">
                            <AlertDialogCancel disabled={busy}>Volver</AlertDialogCancel>
                            <AlertDialogAction
                                disabled={busy || typed !== CONFIRM_WORD}
                                onClick={confirm}
                                className={buttonVariants({ variant: 'destructive' })}
                            >
                                Eliminar cuenta
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </section>
    );
}
