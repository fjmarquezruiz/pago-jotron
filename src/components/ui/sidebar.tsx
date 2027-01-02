'use client';

import * as React from 'react';
import { Collapsible, Slot } from 'radix-ui';
import { ChevronRight, MoveLeft, MoveRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/** Variantes de la barra lateral. */
type SidebarVariant = 'default' | 'admin';

/** Estado de la barra lateral compartido con sus elementos. */
const SidebarContext = React.createContext<{ collapsed: boolean; variant: SidebarVariant }>({
    collapsed: false,
    variant: 'default',
});

/** Propiedades de `Sidebar`. */
export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
    /**
     * `default`: el componente Sidebar de Figma (enlace actual en `brand-subtle`). `admin`: el
     * menú de las páginas del panel (Figma: admin-sidebar): fondo `muted`, logo centrado sin línea
     * debajo, enlaces de 40 px con el actual en `brand` sólido.
     */
    variant?: SidebarVariant;
    /** Solo iconos (64 px). Las etiquetas pasan a tooltip. */
    collapsed?: boolean;
    /** Cabecera (logo o nombre del panel). */
    header?: React.ReactNode;
    /** Pie (usuario, cerrar sesión). */
    footer?: React.ReactNode;
    /** Si se pasa, muestra el botón de plegar o desplegar en la cabecera (Figma: showCollapse). */
    onCollapsedChange?: (collapsed: boolean) => void;
}

/**
 * Navegación lateral del panel de administración (Figma: Sidebar). Mide 260 px
 * (256 la variante `admin`),
 * o 64 px plegada.
 *
 * @example
 * <Sidebar header={<Logo />}><SidebarItem href="/admin/pedidos" icon={<Package />} current>Pedidos</SidebarItem></Sidebar>
 */
const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
    (
        {
            className,
            variant = 'default',
            collapsed = false,
            header,
            footer,
            onCollapsedChange,
            children,
            ...props
        },
        ref,
    ) => (
        <SidebarContext.Provider value={{ collapsed, variant }}>
            <aside
                ref={ref}
                data-collapsed={collapsed || undefined}
                className={cn(
                    'flex h-full flex-col border-r border-sidebar-border text-sidebar-foreground transition-[width]',
                    variant === 'admin'
                        ? 'gap-gap-xl bg-muted px-inset-xl py-inset-2xl'
                        : 'bg-background',
                    collapsed ? 'w-16' : variant === 'admin' ? 'w-64' : 'w-65',
                    className,
                )}
                {...props}
            >
                {variant === 'admin' && header && (
                    <div className="flex shrink-0 justify-center">{header}</div>
                )}
                {variant !== 'admin' && (header || onCollapsedChange) && (
                    <div
                        className={cn(
                            'flex shrink-0 items-center gap-gap-xs py-inset-xs',
                            collapsed ? 'justify-center' : 'justify-between px-inset-sm',
                        )}
                    >
                        {!(collapsed && onCollapsedChange) && header}
                        {onCollapsedChange && (
                            <IconButton
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => onCollapsedChange(!collapsed)}
                                aria-label={collapsed ? 'Desplegar menú' : 'Plegar menú'}
                                aria-expanded={!collapsed}
                            >
                                {collapsed ? <MoveRight /> : <MoveLeft />}
                            </IconButton>
                        )}
                    </div>
                )}
                <nav
                    aria-label="Panel"
                    className={cn(
                        'flex flex-1 flex-col overflow-y-auto',
                        variant === 'admin'
                            ? 'gap-gap-xs'
                            : cn('gap-1 py-inset-md', collapsed ? 'px-inset-xs' : 'px-inset-sm'),
                    )}
                >
                    {children}
                </nav>
                {footer && variant !== 'admin' && (
                    <div className="shrink-0 px-inset-sm py-inset-xs">{footer}</div>
                )}
            </aside>
        </SidebarContext.Provider>
    ),
);
Sidebar.displayName = 'Sidebar';

/** Grupo de enlaces de la variante `admin`: 2 px entre ellos (Figma: NavigationGroup > Frame). */
const SidebarGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn('flex flex-col gap-gap-3xs', className)} {...props} />
    ),
);
SidebarGroup.displayName = 'SidebarGroup';

/** Título de un grupo de enlaces. Se oculta (solo lector de pantalla) con la barra plegada. */
const SidebarGroupLabel = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
    const { collapsed } = React.useContext(SidebarContext);
    return (
        <>
            {collapsed && <hr aria-hidden="true" className="w-full border-border" />}
            <p
                ref={ref}
                className={cn(
                    'text-xs text-muted-foreground uppercase',
                    collapsed && 'sr-only',
                    className,
                )}
                {...props}
            />
        </>
    );
});
SidebarGroupLabel.displayName = 'SidebarGroupLabel';

/** Propiedades de `SidebarItem`. */
export interface SidebarItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    /** Icono de Lucide. */
    icon?: React.ReactNode;
    /** Página actual: añade `aria-current="page"` y el estilo de marca. */
    current?: boolean;
    /** Nivel de anidación: 12, 28 y 44 px de sangrado. */
    level?: 1 | 2 | 3;
    /** Contenido a la derecha (contador, badge). Se oculta plegada. */
    trailing?: React.ReactNode;
    /** Renderiza el hijo (por ejemplo `next/link`) en lugar de un `<a>`. */
    asChild?: boolean;
}

/**
 * Enlace de la barra lateral (Figma: SidebarItem). Plegada, enseña solo el icono y
 * el texto sale en un tooltip.
 */
const SidebarItem = React.forwardRef<HTMLAnchorElement, SidebarItemProps>(
    ({ className, icon, current, level = 1, trailing, asChild, children, ...props }, ref) => {
        const { collapsed, variant } = React.useContext(SidebarContext);
        const admin = variant === 'admin';
        const Comp = asChild ? Slot.Root : 'a';
        const child = asChild && React.isValidElement(children) ? children : null;
        const label = child ? (child.props as { children?: React.ReactNode }).children : children;
        const content = (
            <>
                {icon && (
                    <span
                        aria-hidden="true"
                        className={cn(
                            'flex shrink-0',
                            admin ? '[&_svg]:size-icon-xs' : '[&_svg]:size-icon-sm',
                        )}
                    >
                        {icon}
                    </span>
                )}
                <span
                    className={cn(
                        'flex-1',
                        // En `admin`, como en Figma, el texto no se recorta: «Registro de actividad»
                        // roza el borde del enlace y se queda dentro de su relleno.
                        admin ? 'whitespace-nowrap' : 'truncate',
                        collapsed && 'sr-only',
                    )}
                >
                    {label}
                </span>
                {trailing && !collapsed && <span className="shrink-0">{trailing}</span>}
            </>
        );
        const item = (
            <Comp
                ref={ref}
                aria-current={current ? 'page' : undefined}
                className={cn(
                    admin
                        ? 'flex min-h-control-md w-full cursor-pointer items-center gap-gap-xs rounded-sm px-inset-lg py-inset-xs text-left text-sm font-medium transition-colors'
                        : 'flex min-h-control-sm items-center gap-gap-xs rounded-lg px-inset-sm py-inset-xs text-xs font-medium transition-colors aria-disabled:pointer-events-none aria-disabled:bg-transparent aria-disabled:text-muted-foreground',
                    level === 2 && !collapsed && 'pl-7',
                    level === 3 && !collapsed && 'pl-11',
                    collapsed && 'justify-center px-0',
                    admin
                        ? current
                            ? 'bg-brand text-primary-foreground'
                            : 'text-muted-foreground hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-50'
                        : current
                          ? 'bg-brand-subtle text-brand-subtle-foreground hover:bg-sidebar-accent'
                          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground',
                    className,
                )}
                {...props}
            >
                {child
                    ? React.cloneElement(
                          child as React.ReactElement<{ children?: React.ReactNode }>,
                          {},
                          content,
                      )
                    : content}
            </Comp>
        );
        if (!collapsed) return item;
        return (
            <Tooltip>
                <TooltipTrigger asChild>{item}</TooltipTrigger>
                <TooltipContent side="right">{label}</TooltipContent>
            </Tooltip>
        );
    },
);
SidebarItem.displayName = 'SidebarItem';

/** Propiedades de `SidebarSubmenu`. */
export interface SidebarSubmenuProps {
    /** Texto del grupo. */
    label: React.ReactNode;
    /** Icono de Lucide. */
    icon?: React.ReactNode;
    /** Abierto al cargar. */
    defaultOpen?: boolean;
    /** Marca el grupo cuando contiene la página actual. */
    current?: boolean;
    /** `SidebarItem` con `level={2}`. */
    children: React.ReactNode;
}

/**
 * Grupo desplegable de la barra lateral (Figma: SidebarItem con hasChildren y expanded).
 * Plegada la barra, enseña solo los hijos con su icono.
 *
 * @example
 * <SidebarSubmenu label="Catálogo" icon={<Wine />} defaultOpen>
 *     <SidebarItem href="/admin/productos" level={2}>Vinos</SidebarItem>
 * </SidebarSubmenu>
 */
function SidebarSubmenu({ label, icon, defaultOpen, current, children }: SidebarSubmenuProps) {
    const { collapsed } = React.useContext(SidebarContext);
    if (collapsed) return <>{children}</>;
    return (
        <Collapsible.Root defaultOpen={defaultOpen} className="flex flex-col gap-1">
            <Collapsible.Trigger
                className={cn(
                    'group flex min-h-control-sm w-full cursor-pointer items-center gap-gap-xs rounded-lg px-inset-sm py-inset-xs text-left text-xs font-medium transition-colors hover:bg-sidebar-accent',
                    current ? 'text-brand' : 'text-muted-foreground hover:text-sidebar-foreground',
                )}
            >
                {icon && (
                    <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-icon-sm">
                        {icon}
                    </span>
                )}
                <span className="flex-1 truncate">{label}</span>
                <ChevronRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90"
                />
            </Collapsible.Trigger>
            <Collapsible.Content className="flex flex-col gap-1">{children}</Collapsible.Content>
        </Collapsible.Root>
    );
}

export { Sidebar, SidebarGroup, SidebarGroupLabel, SidebarItem, SidebarSubmenu };
