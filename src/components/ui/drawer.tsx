'use client';

import * as React from 'react';
import { Dialog as DrawerPrimitive } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DialogOverlay } from '@/components/ui/dialog';

/**
 * Panel lateral superpuesto (Figma: Drawer). Para el carrito, filtros en móvil o detalles.
 * Usa `DrawerTitle` siempre (los lectores de pantalla lo anuncian).
 *
 * @example
 * <Drawer>
 *     <DrawerTrigger asChild><IconButton aria-label="Abrir carrito"><ShoppingBag /></IconButton></DrawerTrigger>
 *     <DrawerContent position="right"><DrawerHeader><DrawerTitle>Tu carrito</DrawerTitle></DrawerHeader></DrawerContent>
 * </Drawer>
 */
const Drawer = DrawerPrimitive.Root;
/** Reexportación del primitivo de Radix. */
const DrawerTrigger = DrawerPrimitive.Trigger;
/** Reexportación del primitivo de Radix. */
const DrawerClose = DrawerPrimitive.Close;

/** Variantes de estilo de `drawer`. */
const drawerVariants = cva(
    'fixed inset-y-0 z-50 flex h-full w-full flex-col bg-popover text-popover-foreground shadow-2xl transition ease-in-out data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=open]:animate-in data-[state=open]:duration-300',
    {
        variants: {
            position: {
                left: 'left-0 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
                right: 'right-0 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
            },
            size: { sm: 'sm:max-w-70', md: 'sm:max-w-90', lg: 'sm:max-w-120' },
        },
        defaultVariants: { position: 'right', size: 'md' },
    },
);

/** Propiedades de `DrawerContent`. */
export interface DrawerContentProps
    extends
        React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content>,
        VariantProps<typeof drawerVariants> {
    /** Oculta el botón de cerrar (Figma: hasClose). */
    hideClose?: boolean;
}

/** Contenido del panel, con overlay y botón de cerrar. */
const DrawerContent = React.forwardRef<
    React.ElementRef<typeof DrawerPrimitive.Content>,
    DrawerContentProps
>(({ className, position, size, hideClose = false, children, ...props }, ref) => (
    <DrawerPrimitive.Portal>
        <DialogOverlay />
        <DrawerPrimitive.Content
            ref={ref}
            className={cn(drawerVariants({ position, size }), className)}
            {...props}
        >
            {children}
            {!hideClose && (
                <DrawerPrimitive.Close
                    aria-label="Cerrar"
                    className="absolute top-inset-lg right-inset-xl inline-flex size-control-sm cursor-pointer items-center justify-center rounded-sm transition-colors hover:bg-accent max-md:top-3.5 max-md:right-4.5"
                >
                    <X className="size-icon-xs" aria-hidden="true" />
                </DrawerPrimitive.Close>
            )}
        </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
));
DrawerContent.displayName = 'DrawerContent';

/** Cabecera fija del panel. */
function DrawerHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'flex min-h-19 shrink-0 flex-col justify-center gap-gap-2xs py-inset-lg pr-19 pl-inset-xl',
                className,
            )}
            {...props}
        />
    );
}

/** Zona con scroll para el contenido. */
function DrawerBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('flex flex-1 flex-col gap-gap-md overflow-y-auto p-inset-xl', className)}
            {...props}
        />
    );
}

/** Pie fijo con las acciones. */
function DrawerFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('flex flex-col gap-gap-xs border-t px-inset-xl py-inset-md', className)}
            {...props}
        />
    );
}

/** Título del panel. */
const DrawerTitle = React.forwardRef<
    React.ElementRef<typeof DrawerPrimitive.Title>,
    React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
>(({ className, ...props }, ref) => (
    <DrawerPrimitive.Title ref={ref} className={cn('text-xl font-medium', className)} {...props} />
));
DrawerTitle.displayName = 'DrawerTitle';

/** Descripción del panel. */
const DrawerDescription = React.forwardRef<
    React.ElementRef<typeof DrawerPrimitive.Description>,
    React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
>(({ className, ...props }, ref) => (
    <DrawerPrimitive.Description
        ref={ref}
        className={cn('text-sm text-muted-foreground', className)}
        {...props}
    />
));
DrawerDescription.displayName = 'DrawerDescription';

export {
    Drawer,
    DrawerTrigger,
    DrawerClose,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    DrawerTitle,
    DrawerDescription,
};
