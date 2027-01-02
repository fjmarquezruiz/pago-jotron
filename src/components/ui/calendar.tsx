'use client';

import * as React from 'react';
import { MoveLeft, MoveRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/ui/button';

/** Iniciales de los días, empezando en lunes. */
const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
/** Nombres de los días para los lectores de pantalla. */
const WEEKDAYS_LONG = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
/** Nombre del mes en español. */
const monthName = (m: number) =>
    new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(new Date(2000, m, 1));

/** Compara dos fechas por día, ignorando la hora. */
function sameDay(a?: Date, b?: Date): boolean {
    return (
        !!a &&
        !!b &&
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

/** Quita la hora de una fecha para comparar por días. */
function startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Propiedades de `Calendar`. */
export interface CalendarProps {
    selected?: Date;
    onSelect: (date: Date) => void;
    /** Primer día elegible (incluido). */
    min?: Date;
    /** Último día elegible (incluido). Para la fecha de nacimiento: hoy menos 18 años. */
    max?: Date;
    /** Último día de un rango que empieza en `selected`: pinta los días intermedios (Figma: range). */
    rangeEnd?: Date;
    className?: string;
}

/**
 * Rejilla mensual (Figma: _Calendar / _CalendarDay). Semana de lunes a domingo,
 * selectores de mes y año para saltar rápido (útil en la fecha de nacimiento) y
 * navegación con teclado: flechas, Inicio y Fin (semana), Re Pág y Av Pág (mes; con Mayús, año).
 *
 * @example
 * <Calendar selected={fecha} onSelect={setFecha} max={hace18Anios} />
 */
function Calendar({ selected, onSelect, min, max, rangeEnd, className }: CalendarProps) {
    const today = new Date();
    const initial = selected ?? (max && max < today ? max : today);
    const [view, setView] = React.useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
    const [focused, setFocused] = React.useState<Date>(selected ?? initial);
    const gridRef = React.useRef<HTMLDivElement>(null);

    const year = view.getFullYear();
    const month = view.getMonth();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - offset + i));

    /** Dice si la fecha queda fuera del rango permitido. */
    const isDisabled = (d: Date) =>
        (min && d < startOfDay(min)) || (max && d > startOfDay(max)) || false;
    const minYear = min?.getFullYear() ?? today.getFullYear() - 100;
    const maxYear = max?.getFullYear() ?? today.getFullYear() + 5;
    const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i);

    /** Lleva el foco a otro día. */
    const moveFocus = (d: Date) => {
        setFocused(d);
        if (d.getMonth() !== month || d.getFullYear() !== year)
            setView(new Date(d.getFullYear(), d.getMonth(), 1));
        requestAnimationFrame(() =>
            gridRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus(),
        );
    };

    /** Navegación del calendario con el teclado. */
    const onKeyDown = (e: React.KeyboardEvent) => {
        const y = focused.getFullYear();
        const m = focused.getMonth();
        const day = focused.getDate();
        const weekday = (focused.getDay() + 6) % 7;
        const months = (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1);
        // El día 31 no existe en todos los meses: se queda en el último del mes de destino.
        const lastDay = new Date(y, m + months + 1, 0).getDate();
        const target = {
            ArrowLeft: new Date(y, m, day - 1),
            ArrowRight: new Date(y, m, day + 1),
            ArrowUp: new Date(y, m, day - 7),
            ArrowDown: new Date(y, m, day + 7),
            Home: new Date(y, m, day - weekday),
            End: new Date(y, m, day + 6 - weekday),
            PageUp: new Date(y, m + months, Math.min(day, lastDay)),
            PageDown: new Date(y, m + months, Math.min(day, lastDay)),
        }[e.key];
        if (!target) return;
        e.preventDefault();
        moveFocus(target);
    };

    const selectClass =
        'h-control-xs cursor-pointer rounded-sm border border-input bg-card px-inset-xs text-sm capitalize';

    return (
        <div className={cn('flex w-fit flex-col gap-2', className)}>
            <div className="flex items-center justify-between gap-gap-xs">
                <IconButton
                    aria-label="Mes anterior"
                    variant="ghost"
                    size="sm"
                    className="max-md:size-10"
                    onClick={() => setView(new Date(year, month - 1, 1))}
                >
                    <MoveLeft />
                </IconButton>
                <div className="flex gap-gap-2xs">
                    <select
                        aria-label="Mes"
                        className={selectClass}
                        value={month}
                        onChange={(e) => setView(new Date(year, Number(e.target.value), 1))}
                    >
                        {Array.from({ length: 12 }, (_, m) => (
                            <option key={m} value={m}>
                                {monthName(m)}
                            </option>
                        ))}
                    </select>
                    <select
                        aria-label="Año"
                        className={selectClass}
                        value={year}
                        onChange={(e) => setView(new Date(Number(e.target.value), month, 1))}
                    >
                        {years.map((y) => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </select>
                </div>
                <IconButton
                    aria-label="Mes siguiente"
                    variant="ghost"
                    size="sm"
                    className="max-md:size-10"
                    onClick={() => setView(new Date(year, month + 1, 1))}
                >
                    <MoveRight />
                </IconButton>
            </div>
            <div role="grid" ref={gridRef} onKeyDown={onKeyDown} className="grid grid-cols-7">
                {WEEKDAYS.map((w, i) => (
                    <abbr
                        key={w}
                        title={WEEKDAYS_LONG[i]}
                        className="flex h-4 items-center justify-center text-xs font-medium text-muted-foreground no-underline"
                    >
                        {w}
                    </abbr>
                ))}
                {days.map((d) => {
                    const outside = d.getMonth() !== month;
                    const isSel = sameDay(d, selected) || sameDay(d, rangeEnd);
                    const inRange =
                        !!selected && !!rangeEnd && !isSel && d > selected && d < rangeEnd;
                    const isToday = sameDay(d, today);
                    const disabled = isDisabled(d);
                    return (
                        <button
                            key={d.toISOString()}
                            type="button"
                            role="gridcell"
                            tabIndex={sameDay(d, focused) ? 0 : -1}
                            disabled={disabled}
                            aria-selected={isSel}
                            aria-current={isToday ? 'date' : undefined}
                            aria-label={new Intl.DateTimeFormat('es-ES', {
                                dateStyle: 'full',
                            }).format(d)}
                            onClick={() => {
                                setFocused(d);
                                onSelect(d);
                            }}
                            className={cn(
                                'flex size-control-md cursor-pointer items-center justify-center rounded-lg text-sm tabular-nums transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground max-md:size-10',
                                outside && 'text-muted-foreground',
                                isToday && !isSel && 'border border-ring font-semibold',
                                inRange &&
                                    'rounded-none bg-brand-subtle text-brand-subtle-foreground',
                                isSel &&
                                    'bg-brand font-semibold text-brand-foreground hover:bg-brand-hover',
                            )}
                        >
                            {d.getDate()}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export { Calendar, sameDay };
