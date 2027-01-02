'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Strong } from '@/components/admin/admin-dialog-frame';
import { AdminRowMenu, type AdminRowAction } from '@/components/admin/admin-row-menu';
import type { AdminStatusSteps } from '@/components/admin/admin-status-dialog';
import { AdminStatusToggle } from '@/components/admin/admin-status-toggle';
import { DialogFrame } from '@/components/admin/admin-dialog-frame';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogDescription,
} from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { selfChangeWarning } from '@/lib/admin/users';
import { changeAccessRequest } from './change-access-request';
import { UserStatusBadge } from './user-badges';

/** Propiedades de `UserStatusControl`. */
export interface UserStatusControlProps {
    userId: number;
    /** Nombre y apellidos, o el correo. */
    name: string;
    isActive: boolean;
    /**
     * Es el único administrador activo: desactivarlo dejaría la tienda sin ninguno, así que en vez
     * de confirmar se enseña el aviso. La tabla no lo sabe; ahí lo avisa el 409 del servidor.
     */
    isLastAdmin?: boolean;
    /** Es la cuenta de quien mira: al desactivarla pierde el acceso al panel. */
    isSelf?: boolean;
    /** Primera acción del menú de la tabla («Ver»); obligatoria con `variant="menu"`. */
    primary?: AdminRowAction;
    /** `switch` en la ficha (Estado + interruptor + insignia) y `menu` en la tabla (⋯). */
    variant: 'switch' | 'menu';
}

/**
 * Activar o desactivar una cuenta (CU12), con el patrón de estado del panel: el interruptor de la
 * ficha o el menú ⋯ de la tabla abren el mismo modal de confirmación, también al reactivar. Si es
 * el último administrador activo se enseña «Siempre debe quedar al menos un administrador»
 * (Figma: admin-modal-last-admin), ya sea antes de confirmar o porque el servidor lo rechaza (409).
 *
 * @param props - La cuenta, si es el último administrador o la propia, y dónde se pinta.
 */
export function UserStatusControl({
    userId,
    name,
    isActive,
    isLastAdmin = false,
    isSelf = false,
    variant,
    primary,
}: UserStatusControlProps) {
    const router = useRouter();
    const [lastAdminNotice, setLastAdminNotice] = useState(false);

    /** Activa o desactiva la cuenta. */
    async function change(nextIsActive: boolean): Promise<boolean> {
        const outcome = await changeAccessRequest(userId, { isActive: nextIsActive });
        if (outcome.kind === 'last_admin') {
            setLastAdminNotice(true);
            return true;
        }
        if (outcome.kind === 'error') {
            toast.error('No se ha podido guardar el cambio. Inténtalo de nuevo.');
            return false;
        }
        if (outcome.kind === 'rejected') toast.error(outcome.message);
        else toast.success(nextIsActive ? 'Cuenta reactivada' : 'Cuenta desactivada');
        router.refresh();
        return true;
    }

    const steps: AdminStatusSteps = {
        on: {
            title: '¿Reactivar usuario?',
            confirmLabel: 'Reactivar usuario',
            body: (
                <p>
                    La cuenta de <Strong>{name}</Strong> volverá a poder iniciar sesión y realizar
                    pedidos.
                </p>
            ),
        },
        off: {
            title: '¿Desactivar usuario?',
            confirmLabel: 'Desactivar usuario',
            tone: 'destructive',
            body: (
                <>
                    <p>
                        ¿Seguro que quieres desactivar la cuenta de <Strong>{name}</Strong>? Esta
                        persona ya no podrá iniciar sesión ni realizar pedidos.
                    </p>
                    <p>
                        Esta acción se puede revertir: puedes volver a activar la cuenta cuando
                        quieras.
                    </p>
                    {isSelf && <p>{selfChangeWarning('disable')}</p>}
                </>
            ),
        },
    };

    return (
        <>
            {variant === 'switch' ? (
                <AdminStatusToggle
                    checked={isActive}
                    badge={<UserStatusBadge isActive={isActive} />}
                    steps={steps}
                    onChange={change}
                    beforeAsk={(next) => {
                        if (next || !isLastAdmin) return true;
                        setLastAdminNotice(true);
                        return false;
                    }}
                />
            ) : (
                primary && (
                    <AdminRowMenu
                        name={name}
                        primary={primary}
                        status={{
                            active: isActive,
                            onLabel: 'Reactivar',
                            offLabel: 'Desactivar',
                            steps,
                            onChange: change,
                        }}
                    />
                )
            )}
            <AlertDialog open={lastAdminNotice} onOpenChange={setLastAdminNotice}>
                {lastAdminNotice && (
                    <DialogFrame
                        title="No se puede desactivar"
                        footer={
                            <AlertDialogCancel className={buttonVariants({ variant: 'default' })}>
                                Entendido
                            </AlertDialogCancel>
                        }
                    >
                        <AlertDialogDescription className="text-sm text-foreground">
                            Siempre debe quedar al menos un administrador. Da el rol de
                            administrador a otra persona antes de desactivar tu cuenta.
                        </AlertDialogDescription>
                    </DialogFrame>
                )}
            </AlertDialog>
        </>
    );
}
