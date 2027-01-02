'use client';

import * as React from 'react';
import { Tabs as TabsPrimitive } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/ui/button';

/**
 * Pestañas (Figma: Tabs). `variant="line"` con línea base; `contained` sobre fondo gris.
 * Con `orientation="vertical"` en `Tabs`, la lista pasa a columna con la línea a la derecha.
 * `size` en `TabsList` (sm 32, md 40, lg 48, xl 56 px) se aplica a todas las pestañas.
 * `scrollable` deja desplazar la lista en horizontal cuando no caben, con un botón a cada lado
 * (Figma: overflow).
 *
 * @example
 * <Tabs defaultValue="descripcion">
 *     <TabsList>
 *         <TabsTrigger value="descripcion">Descripción</TabsTrigger>
 *         <TabsTrigger value="cata">Nota de cata</TabsTrigger>
 *     </TabsList>
 *     <TabsContent value="descripcion">...</TabsContent>
 * </Tabs>
 */
const Tabs = TabsPrimitive.Root;

/** Variantes de estilo de `tabsList`. */
const tabsListVariants = cva('inline-flex items-center', {
    variants: {
        variant: {
            line: 'border-b data-[orientation=vertical]:w-auto data-[orientation=vertical]:border-r data-[orientation=vertical]:border-b-0',
            contained: 'rounded-md bg-muted p-inset-2xs',
        },
        fullWidth: { true: 'flex w-full [&>button]:flex-1', false: '' },
        size: { sm: '', md: '', lg: '', xl: '' },
        scrollable: {
            true: 'max-w-full min-w-0 justify-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            false: '',
        },
    },
    defaultVariants: { variant: 'line', fullWidth: false, size: 'md', scrollable: false },
});

/** Propiedades de `TabsList`. */
export interface TabsListProps
    extends
        React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
        VariantProps<typeof tabsListVariants> {}

/**
 * Envuelve la lista `scrollable` y le añade los botones de desplazamiento cuando no cabe. Quedan
 * fuera del teclado y del lector de pantalla: las flechas ya recorren las pestañas y las enseñan.
 */
function TabsScroller({ children }: { children: React.ReactNode }) {
    const ref = React.useRef<HTMLDivElement>(null);
    const [edges, setEdges] = React.useState({ start: true, end: true });

    React.useEffect(() => {
        const list = ref.current?.querySelector<HTMLElement>('[role=tablist]');
        if (!list) return;
        /** Actualiza si la lista de pestañas está en un extremo. */
        const update = () =>
            setEdges({
                start: list.scrollLeft <= 1,
                end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
            });
        update();
        const observer = new ResizeObserver(update);
        observer.observe(list);
        list.addEventListener('scroll', update, { passive: true });
        return () => {
            observer.disconnect();
            list.removeEventListener('scroll', update);
        };
    }, []);

    /** Desplaza las pestañas. */
    const scroll = (direction: 1 | -1) => {
        const list = ref.current?.querySelector<HTMLElement>('[role=tablist]');
        list?.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: 'smooth' });
    };
    /** Botón de desplazamiento. */
    const button = (direction: 1 | -1, disabled: boolean) => (
        <IconButton
            type="button"
            variant="ghost"
            size="sm"
            aria-hidden="true"
            tabIndex={-1}
            aria-label={direction === 1 ? 'Ver más pestañas' : 'Ver pestañas anteriores'}
            disabled={disabled}
            onClick={() => scroll(direction)}
        >
            {direction === 1 ? <ChevronRight /> : <ChevronLeft />}
        </IconButton>
    );
    const overflows = !(edges.start && edges.end);
    return (
        <div ref={ref} className="flex max-w-full min-w-0 items-center">
            {overflows && button(-1, edges.start)}
            {children}
            {overflows && button(1, edges.end)}
        </div>
    );
}

/** Lista de pestañas (`role="tablist"`). */
const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, TabsListProps>(
    ({ className, variant, fullWidth, size, scrollable, ...props }, ref) => {
        const list = (
            <TabsPrimitive.List
                ref={ref}
                data-variant={variant ?? 'line'}
                data-size={size ?? 'md'}
                className={cn(
                    tabsListVariants({ variant, fullWidth, size, scrollable }),
                    'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
                    className,
                )}
                {...props}
            />
        );
        return scrollable ? <TabsScroller>{list}</TabsScroller> : list;
    },
);
TabsList.displayName = 'TabsList';

/**
 * Pestaña (Figma: TabItem). La activa lleva línea inferior de 2 px y texto medium,
 * así no depende solo del color.
 */
const TabsTrigger = React.forwardRef<
    React.ElementRef<typeof TabsPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
    <TabsPrimitive.Trigger
        ref={ref}
        className={cn(
            "-mb-px inline-flex h-control-md cursor-pointer items-center justify-center gap-gap-xs border-b-2 border-transparent px-inset-md text-sm whitespace-nowrap text-foreground transition-colors hover:bg-accent focus-visible:rounded-sm disabled:pointer-events-none disabled:opacity-50 in-data-[size=lg]:h-control-lg in-data-[size=lg]:px-inset-lg in-data-[size=lg]:text-base in-data-[size=sm]:h-control-xs in-data-[size=sm]:px-inset-sm in-data-[size=sm]:text-xs in-data-[size=xl]:h-control-xl in-data-[size=xl]:px-inset-xl in-data-[size=xl]:text-xl in-data-[variant=contained]:mb-0 data-[orientation=vertical]:-mr-px data-[orientation=vertical]:mb-0 data-[orientation=vertical]:justify-start data-[orientation=vertical]:border-r-2 data-[orientation=vertical]:border-b-0 data-[state=active]:border-foreground data-[state=active]:font-medium [&_svg:not([class*='size-'])]:size-icon-sm in-data-[size=sm]:[&_svg:not([class*='size-'])]:size-icon-xs in-data-[size=xl]:[&_svg:not([class*='size-'])]:size-icon-md",
            className,
        )}
        {...props}
    />
));
TabsTrigger.displayName = 'TabsTrigger';

/** Panel asociado a una pestaña. */
const TabsContent = React.forwardRef<
    React.ElementRef<typeof TabsPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
    <TabsPrimitive.Content
        ref={ref}
        className={cn(
            'pt-inset-md data-[orientation=vertical]:pt-0 data-[orientation=vertical]:pl-inset-md',
            className,
        )}
        {...props}
    />
));
TabsContent.displayName = 'TabsContent';

export { Tabs, TabsList, TabsTrigger, TabsContent };
