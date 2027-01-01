import Link from 'next/link';
import {
    Table,
    TableActionsCol,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { userFullName, userNumber } from '@/lib/admin/users';
import type { AdminUsersPage } from '@/lib/db/admin-users';
import { formatShortDate } from '@/lib/orders/dates';
import { UserRoleBadge, UserStatusBadge } from './user-badges';
import { UserStatusControl } from './user-status-control';

/**
 * Tabla de usuarios del panel (Figma: users-list): ID, Nombre, Correo electrónico, Rol, Registrado,
 * Estado y Acciones, con las columnas de 110 / resto / 280 / 150 / 130 / 110 / 100 px. El nombre lleva
 * a la ficha, donde se cambia el rol, y el menú ⋯ ofrece «Ver» y activar o desactivar la cuenta con
 * su modal (editar y eliminar no existen: el perfil lo edita cada cliente y las cuentas se
 * desactivan, no se borran). El menú va fuera del enlace de la fila. Si no cabe,
 * se desplaza con el ID y las Acciones fijos.
 *
 * @param props.rows - Los usuarios de la página (`getAdminUsersPage`).
 * @param props.currentUserId - Cuenta de quien mira, para avisarle si se desactiva a sí misma.
 */
export function AdminUsersTable({
    rows,
    currentUserId,
}: {
    rows: AdminUsersPage['items'];
    currentUserId: number;
}) {
    return (
        <Table size="xs" className="min-w-265 table-fixed">
            <colgroup>
                <col className="w-28 md:w-32" />
                <col />
                <col className="w-70" />
                <col className="w-37.5" />
                <col className="w-32.5" />
                <col className="w-27.5" />
                <TableActionsCol />
            </colgroup>
            <TableHeader>
                <TableRow className="bg-inherit hover:bg-inherit">
                    <TableHead sticky="left">ID</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Correo electrónico</TableHead>
                    <TableHead align="center">Rol</TableHead>
                    <TableHead>Registrado</TableHead>
                    <TableHead align="center">Estado</TableHead>
                    <TableHead sticky="right" align="right">
                        Acciones
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row) => (
                    <TableRow key={row.id}>
                        <TableCell sticky="left" className="font-semibold">
                            <Link
                                href={`/admin/usuarios/${row.id}`}
                                aria-label={`Ver usuario ${userNumber(row.id)}`}
                                className="hover:underline max-md:inline-flex max-md:min-h-control-lg max-md:items-center"
                            >
                                {userNumber(row.id)}
                            </Link>
                        </TableCell>
                        <TableCell className="truncate">
                            <Link
                                href={`/admin/usuarios/${row.id}`}
                                className="hover:underline max-md:inline-flex max-md:min-h-control-lg max-md:items-center"
                            >
                                {userFullName(row)}
                            </Link>
                        </TableCell>
                        <TableCell className="truncate">{row.email}</TableCell>
                        <TableCell align="center">
                            <UserRoleBadge role={row.role} />
                        </TableCell>
                        <TableCell>{formatShortDate(row.registrationDate)}</TableCell>
                        <TableCell align="center">
                            <UserStatusBadge isActive={row.isActive} />
                        </TableCell>
                        <TableCell sticky="right" align="right">
                            <div className="flex items-center justify-end gap-gap-2xs">
                                <UserStatusControl
                                    variant="menu"
                                    primary={{
                                        label: 'Ver',
                                        href: `/admin/usuarios/${row.id}`,
                                    }}
                                    userId={row.id}
                                    name={userFullName(row)}
                                    isActive={row.isActive}
                                    isSelf={row.id === currentUserId}
                                />
                            </div>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
