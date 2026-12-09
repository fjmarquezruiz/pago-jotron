import Link from 'next/link';
import {
    Table,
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
 * Estado y Acciones, con las columnas de 110 / resto / 280 / 150 / 130 / 110 / 140 px. El nombre lleva
 * a la ficha, donde se cambia el rol, y el menú ⋯ ofrece «Ver» y activar o desactivar la cuenta con
 * su modal (editar y eliminar no existen: el perfil lo edita cada cliente y las cuentas se
 * desactivan, no se borran). El menú va fuera del enlace de la fila. En pantallas
 * pequeñas cada usuario es una fila de lista.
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
        <>
            <ul className="flex flex-col rounded-sm border md:hidden">
                {rows.map((row) => (
                    <li key={row.id} className="flex items-start border-b last:border-b-0">
                        <Link
                            href={`/admin/usuarios/${row.id}`}
                            aria-label={`Ver usuario ${userNumber(row.id)}`}
                            className="flex min-w-0 flex-1 flex-col gap-gap-xs p-inset-md text-xs transition-colors hover:bg-muted/50"
                        >
                            <span className="flex items-center justify-between gap-gap-sm">
                                <span className="font-semibold">{userNumber(row.id)}</span>
                                <UserStatusBadge isActive={row.isActive} />
                            </span>
                            <span className="font-medium">{userFullName(row)}</span>
                            <span className="truncate text-muted-foreground">{row.email}</span>
                            <span className="flex items-center justify-between gap-gap-sm text-muted-foreground">
                                <UserRoleBadge role={row.role} />
                                <span>{formatShortDate(row.registrationDate)}</span>
                            </span>
                        </Link>
                        <span className="p-inset-xs">
                            <UserStatusControl
                                variant="menu"
                                primary={{ label: 'Ver', href: `/admin/usuarios/${row.id}` }}
                                userId={row.id}
                                name={userFullName(row)}
                                isActive={row.isActive}
                                isSelf={row.id === currentUserId}
                            />
                        </span>
                    </li>
                ))}
            </ul>
            <div className="hidden md:block">
                <Table stacked size="xs" className="table-fixed">
                    <colgroup>
                        <col className="w-27.5" />
                        <col />
                        <col className="w-70" />
                        <col className="w-37.5" />
                        <col className="w-32.5" />
                        <col className="w-27.5" />
                        <col className="w-35" />
                    </colgroup>
                    <TableHeader>
                        <TableRow className="bg-transparent hover:bg-transparent">
                            <TableHead>ID</TableHead>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Correo electrónico</TableHead>
                            <TableHead align="center">Rol</TableHead>
                            <TableHead>Registrado</TableHead>
                            <TableHead align="center">Estado</TableHead>
                            <TableHead align="right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.id}>
                                <TableCell label="ID" className="font-semibold">
                                    {userNumber(row.id)}
                                </TableCell>
                                <TableCell label="Nombre" className="truncate">
                                    <Link
                                        href={`/admin/usuarios/${row.id}`}
                                        className="hover:underline"
                                    >
                                        {userFullName(row)}
                                    </Link>
                                </TableCell>
                                <TableCell label="Correo electrónico" className="truncate">
                                    {row.email}
                                </TableCell>
                                <TableCell label="Rol" align="center">
                                    <UserRoleBadge role={row.role} />
                                </TableCell>
                                <TableCell label="Registrado">
                                    {formatShortDate(row.registrationDate)}
                                </TableCell>
                                <TableCell label="Estado" align="center">
                                    <UserStatusBadge isActive={row.isActive} />
                                </TableCell>
                                <TableCell label="Acciones" align="right">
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
            </div>
        </>
    );
}
