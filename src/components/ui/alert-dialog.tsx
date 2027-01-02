'use client';

import * as React from 'react';
import { AlertDialog as AlertDialogPrimitive } from 'radix-ui';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { dialogContentVariants } from '@/components/ui/dialog';

/**
 * Confirmación de acciones (Figma: Dialog, type=alert). Es la única forma de confirmar
 * una acción destructiva (borrar un vino, anular un pedido). No se cierra al pulsar fuera.
 *
 * @example
 * <AlertDialog>
 *     <AlertDialogTrigger asChild><Button variant="destructive">Anular pedido</Button></AlertDialogTrigger>
 *     <AlertDialogContent>
 *         <AlertDialogHeader>
 *             <AlertDialogTitle>¿Anular el pedido #1024?</AlertDialogTitle>
 *             <AlertDialogDescription>No se puede deshacer.</AlertDialogDescription>
 *         </AlertDialogHeader>
 *         <AlertDialogFooter>
 *             <AlertDialogCancel>Cancelar</AlertDialogCancel>
 *             <AlertDialogAction tone="danger" onClick={anular}>Anular pedido</AlertDialogAction>
 *         </AlertDialogFooter>
 *     </AlertDialogContent>
 * </AlertDialog>
 */
const AlertDialog = AlertDialogPrimitive.Root;
/** Reexportación del primitivo de Radix. */
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

/** Contenido de la confirmación, con overlay. */
const AlertDialogContent = React.forwardRef<
    React.ElementRef<typeof AlertDialogPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content> & {
        size?: 'sm' | 'md' | 'lg';
        /** Muestra el botón de cerrar en la cabecera (Figma: hasClose); equivale a cancelar. */
        showClose?: boolean;
    }
>(({ className, size = 'sm', showClose = false, children, ...props }, ref) => (
    <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialogPrimitive.Content
            ref={ref}
            className={cn(dialogContentVariants({ size }), className)}
            {...props}
        >
            {/* Antes que el contenido: Radix da el foco inicial al último `Cancel` montado. */}
            {showClose && (
                <AlertDialogPrimitive.Cancel
                    aria-label="Cerrar"
                    className="absolute top-4 right-6 z-10 inline-flex size-control-sm cursor-pointer items-center justify-center rounded-sm transition-colors hover:bg-accent max-md:top-2.5 max-md:right-4.5"
                >
                    <X className="size-icon-xs" aria-hidden="true" />
                </AlertDialogPrimitive.Cancel>
            )}
            {children}
        </AlertDialogPrimitive.Content>
    </AlertDialogPrimitive.Portal>
));
AlertDialogContent.displayName = 'AlertDialogContent';

/** Cabecera con el título y una línea debajo. */
function AlertDialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'relative flex shrink-0 items-center gap-gap-md border-b py-inset-lg pr-16 pl-inset-xl',
                className,
            )}
            {...props}
        />
    );
}

/** Cuerpo de la confirmación, con `AlertDialogDescription` dentro. */
function AlertDialogBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn('flex flex-col gap-gap-md p-inset-xl text-sm', className)} {...props} />
    );
}

/** Pie con Cancelar y la acción. */
function AlertDialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'flex flex-col-reverse gap-gap-md px-inset-xl pt-inset-lg pb-inset-xl sm:flex-row sm:justify-end',
                className,
            )}
            {...props}
        />
    );
}

/** Pregunta de la confirmación. */
const AlertDialogTitle = React.forwardRef<
    React.ElementRef<typeof AlertDialogPrimitive.Title>,
    React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
    <AlertDialogPrimitive.Title
        ref={ref}
        className={cn('text-lg font-medium', className)}
        {...props}
    />
));
AlertDialogTitle.displayName = 'AlertDialogTitle';

/** Consecuencias de la acción. */
const AlertDialogDescription = React.forwardRef<
    React.ElementRef<typeof AlertDialogPrimitive.Description>,
    React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
    <AlertDialogPrimitive.Description
        ref={ref}
        className={cn('text-sm text-foreground', className)}
        {...props}
    />
));
AlertDialogDescription.displayName = 'AlertDialogDescription';

/** Botón que confirma. `tone="danger"` usa el botón `destructive`. */
const AlertDialogAction = React.forwardRef<
    React.ElementRef<typeof AlertDialogPrimitive.Action>,
    React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action> & {
        tone?: 'default' | 'danger';
    }
>(({ className, tone = 'default', ...props }, ref) => (
    <AlertDialogPrimitive.Action
        ref={ref}
        className={cn(
            buttonVariants({ variant: tone === 'danger' ? 'destructive' : 'default' }),
            className,
        )}
        {...props}
    />
));
AlertDialogAction.displayName = 'AlertDialogAction';

/** Botón que cancela y cierra. Recibe el foco al abrir. */
const AlertDialogCancel = React.forwardRef<
    React.ElementRef<typeof AlertDialogPrimitive.Cancel>,
    React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, ...props }, ref) => (
    <AlertDialogPrimitive.Cancel
        ref={ref}
        className={cn(buttonVariants({ variant: 'outline' }), className)}
        {...props}
    />
));
AlertDialogCancel.displayName = 'AlertDialogCancel';

export {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogBody,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogAction,
    AlertDialogCancel,
};
