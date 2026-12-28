/** Límites y paso de un campo numérico. */
export interface StepRange {
    min: number;
    /** `Infinity` si no hay máximo. */
    max: number;
    step: number;
}

/**
 * El valor válido más cercano: dentro de `min` y `max` y en un paso contado desde `min`.
 *
 * @param n - El número escrito o calculado.
 * @param range - Límites y paso.
 * @returns El valor ajustado, sin los restos de coma flotante (`0.1 + 0.2` da `0.3`).
 *
 * @example
 * snapToStep(1.5, { min: 1, max: 18, step: 1 }); // 2
 * snapToStep(999, { min: 1, max: 18, step: 1 }); // 18
 */
export function snapToStep(n: number, { min, max, step }: StepRange): number {
    const base = Number.isFinite(min) ? min : 0;
    const lastStep = Number.isFinite(max) ? Math.floor((max - base) / step + 1e-9) : Infinity;
    const steps = Math.min(lastStep, Math.round((n - base) / step));
    const snapped = Number((base + steps * step).toPrecision(12));
    // Sin existencias `max` queda por debajo de `min`: manda `max`.
    return Math.min(max, Math.max(min, snapped));
}
