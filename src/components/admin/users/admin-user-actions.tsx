'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { DialogFrame, Strong } from '@/components/admin/admin-dialog-frame';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogDescription,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/toast';
import { otherRoles, selfChangeWarning } from '@/lib/admin/users';
import type { Role } from '@/types/auth';
import { changeAccessRequest } from './change-access-request';
import { UserStatusControl } from './user-status-control';

/** Propiedades de `AdminUserActions`. */
export interface AdminUserActionsProps {
    userId: number;
    /** Nombre y apellidos, o el correo. */
    name: string;
    role: Role;
    isActive: boolean;
    /** Es el único administrador activo: cambiarle el rol o desactivarlo dejaría la tienda sin ninguno. */
    isLastAdmin: boolean;
    /** Es la cuenta de quien mira la ficha: al desactivarla o degradarla pierde el acceso al panel. */
    isSelf: boolean;
}

/** Diálogo abierto en las acciones de usuario. */
type Dialog = { kind: 'role'; to: Role } | { kind: 'last-admin' };

/**
 * Controles de la ficha de un usuario (CU12): "Cambiar rol" (un menú con los otros roles; al elegir
 * uno sale el modal de confirmación) y el interruptor de Estado (`UserStatusControl`), que abre un
 * modal en los dos sentidos. Si la cuenta es la del último administrador, en vez de confirmar se
 * enseña el aviso "Siempre debe quedar al menos un administrador" (Figma: admin-modal-last-admin);
 * el servidor lo vuelve a comprobar y su 409 abre el mismo aviso.
 *
 * @param props - La cuenta y si es el último administrador.
 */
export function AdminUserActions({
    userId,
    name,
    role,
    isActive,
    isLastAdmin,
    isSelf,
}: AdminUserActionsProps) {
    const router = useRouter();
    const [dialog, setDialog] = useState<Dialog | null>(null);
    const [busy, setBusy] = useState(false);

    /** Cambia el rol del usuario. */
    async function run(role: Role) {
        if (busy) return;
        setBusy(true);
        const outcome = await changeAccessRequest(userId, { role });
        setBusy(false);
        if (outcome.kind === 'last_admin') {
            setDialog({ kind: 'last-admin' });
            return;
        }
        if (outcome.kind === 'error') {
            toast.error('No se ha podido guardar el cambio. Inténtalo de nuevo.');
            return;
        }
        setDialog(null);
        if (outcome.kind === 'rejected') toast.error(outcome.message);
        else toast.success('Rol actualizado');
        router.refresh();
    }

    /** Aviso en vez de confirmación cuando ya se sabe que no se puede. */
    const start = (next: Dialog) => setDialog(isLastAdmin ? { kind: 'last-admin' } : next);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="xs">
                        Cambiar rol
                        <ChevronDown aria-hidden="true" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {otherRoles(role).map((to) => (
                        <DropdownMenuItem key={to} onSelect={() => start({ kind: 'role', to })}>
                            {to}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
            <UserStatusControl
                variant="switch"
                userId={userId}
                name={name}
                isActive={isActive}
                isLastAdmin={isLastAdmin}
                isSelf={isSelf}
            />

            <AlertDialog
                open={dialog?.kind === 'role'}
                onOpenChange={(next) => !busy && !next && setDialog(null)}
            >
                {dialog?.kind === 'role' && (
                    <DialogFrame
                        title="¿Cambiar el rol?"
                        busy={busy}
                        footer={
                            <>
                                <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                    disabled={busy}
                                    onClick={(event) => {
                                        // Radix cierra el diálogo al pulsar la acción: se cierra solo cuando acaba.
                                        event.preventDefault();
                                        void run(dialog.to);
                                    }}
                                    className={buttonVariants({ variant: 'default' })}
                                >
                                    Guardar rol
                                </AlertDialogAction>
                            </>
                        }
                    >
                        <AlertDialogDescription asChild>
                            <div className="flex flex-col gap-gap-lg text-sm text-foreground">
                                <p>
                                    <Strong>{name}</Strong> pasará de {role} a{' '}
                                    <Strong>{dialog.to}</Strong>.
                                </p>
                                {isSelf && selfChangeWarning(dialog.to) && (
                                    <p>{selfChangeWarning(dialog.to)}</p>
                                )}
                            </div>
                        </AlertDialogDescription>
                    </DialogFrame>
                )}
            </AlertDialog>

            <AlertDialog
                open={dialog?.kind === 'last-admin'}
                onOpenChange={(next) => !next && setDialog(null)}
            >
                {dialog?.kind === 'last-admin' && (
                    <DialogFrame
                        title="No se puede cambiar el rol"
                        footer={
                            <AlertDialogCancel className={buttonVariants({ variant: 'default' })}>
                                Entendido
                            </AlertDialogCancel>
                        }
                    >
                        <AlertDialogDescription className="text-sm text-foreground">
                            Siempre debe quedar al menos un administrador. Da el rol de
                            administrador a otra persona antes de cambiar el tuyo.
                        </AlertDialogDescription>
                    </DialogFrame>
                )}
            </AlertDialog>
        </>
    );
}
