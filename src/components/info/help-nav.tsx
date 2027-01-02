'use client';

import { useEffect, useRef, useState } from 'react';
import { List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { cn } from '@/lib/utils';

/** Un grupo del índice de la ayuda con sus apartados. */
export interface HelpNavGroup {
    title: string;
    sections: { id: string; title: string }[];
}

/** Distancia al borde superior (px) a partir de la cual un apartado cuenta como el que se lee. */
const ACTIVE_OFFSET = 120;

/**
 * Apartado que se está viendo: el último cuyo inicio ha pasado la parte de arriba de la pantalla.
 * Al llegar al final de la página es el último, aunque sea corto.
 *
 * @param ids - Anclas de los apartados, en orden.
 */
function useActiveSection(ids: string[]): string {
    const [active, setActive] = useState(ids[0]);
    const key = ids.join();

    useEffect(() => {
        const list = key.split(',');
        /** Marca en el índice la sección que se está viendo. */
        const update = () => {
            const { scrollHeight } = document.documentElement;
            const atEnd = window.innerHeight + window.scrollY >= scrollHeight - 2;
            const passed = list.filter(
                (id) =>
                    (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <=
                    ACTIVE_OFFSET,
            );
            setActive(atEnd ? list[list.length - 1] : (passed[passed.length - 1] ?? list[0]));
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [key]);

    return active;
}

/** Lista agrupada de enlaces a los apartados. */
function NavList({
    groups,
    active,
    onSelect,
}: {
    groups: HelpNavGroup[];
    active: string;
    onSelect?: (id: string) => void;
}) {
    return (
        <div className="flex flex-col gap-8">
            {groups.map(({ title, sections }) => (
                <div key={title} className="flex flex-col">
                    <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground uppercase">
                        {title}
                    </p>
                    <ul className="flex flex-col">
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    aria-current={section.id === active ? 'location' : undefined}
                                    onClick={(event) => {
                                        if (!onSelect) return;
                                        event.preventDefault();
                                        onSelect(section.id);
                                    }}
                                    className={cn(
                                        'flex min-h-control-lg items-center rounded-sm px-3 py-2 text-sm leading-6 underline-offset-4 hover:underline lg:min-h-control-sm',
                                        section.id === active && 'font-semibold',
                                    )}
                                >
                                    {section.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

/**
 * Índice de la ayuda. En escritorio es una barra lateral fija al hacer scroll; en pantallas pequeñas,
 * un botón flotante que lo abre en un panel. Va al final del contenedor para que el botón no tape el
 * pie de la tienda.
 *
 * @param props.groups - Apartados agrupados.
 */
export function HelpNav({ groups }: { groups: HelpNavGroup[] }) {
    const active = useActiveSection(groups.flatMap(({ sections }) => sections.map(({ id }) => id)));
    const [open, setOpen] = useState(false);
    const target = useRef<string | null>(null);
    const sidebar = useRef<HTMLElement>(null);

    // Si la barra tiene su propio scroll, que el apartado marcado no se quede fuera.
    useEffect(() => {
        const nav = sidebar.current;
        const link = nav?.querySelector<HTMLElement>('[aria-current]');
        if (!nav || !link) return;
        const box = nav.getBoundingClientRect();
        const item = link.getBoundingClientRect();
        if (item.top < box.top) nav.scrollTop -= box.top - item.top;
        else if (item.bottom > box.bottom) nav.scrollTop += item.bottom - box.bottom;
    }, [active]);

    /** Tras cerrar el panel, lleva al apartado elegido y le da el foco. */
    const goToTarget = (event: Event) => {
        const id = target.current;
        if (!id) return;
        target.current = null;
        event.preventDefault();
        history.replaceState(null, '', `#${id}`);
        const section = document.getElementById(id);
        // Primero el foco: si fuera después, cortaría el desplazamiento suave.
        section?.focus({ preventScroll: true });
        section?.scrollIntoView();
    };

    return (
        <>
            <nav
                ref={sidebar}
                aria-label="Apartados de la ayuda"
                className="sticky top-4 col-start-1 row-start-1 hidden max-h-[calc(100dvh-2rem)] self-start overflow-y-auto lg:block"
            >
                <NavList groups={groups} active={active} />
            </nav>

            <div className="pointer-events-none sticky bottom-4 flex justify-end lg:hidden">
                <Drawer open={open} onOpenChange={setOpen}>
                    <DrawerTrigger asChild>
                        <Button variant="brand" size="lg" className="pointer-events-auto shadow-lg">
                            <List aria-hidden="true" />
                            Índice
                        </Button>
                    </DrawerTrigger>
                    <DrawerContent
                        position="left"
                        size="sm"
                        aria-describedby={undefined}
                        onCloseAutoFocus={goToTarget}
                    >
                        <DrawerHeader>
                            <DrawerTitle>Apartados de la ayuda</DrawerTitle>
                        </DrawerHeader>
                        <DrawerBody>
                            <nav aria-label="Apartados de la ayuda">
                                <NavList
                                    groups={groups}
                                    active={active}
                                    onSelect={(id) => {
                                        target.current = id;
                                        setOpen(false);
                                    }}
                                />
                            </nav>
                        </DrawerBody>
                    </DrawerContent>
                </Drawer>
            </div>
        </>
    );
}
