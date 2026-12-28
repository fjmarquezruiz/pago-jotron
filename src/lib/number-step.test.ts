import { describe, expect, it } from 'vitest';
import { snapToStep } from './number-step';

const units = { min: 1, max: 18, step: 1 };

describe('snapToStep', () => {
    it('deja igual un valor válido y respeta los límites', () => {
        expect(snapToStep(5, units)).toBe(5);
        expect(snapToStep(0, units)).toBe(1);
        expect(snapToStep(999, units)).toBe(18);
    });

    it('no admite fracciones de un paso', () => {
        expect(snapToStep(1.5, units)).toBe(2);
        expect(snapToStep(17.9, units)).toBe(18);
    });

    it('cuenta los pasos desde el mínimo y no pasa del último que cabe', () => {
        expect(snapToStep(9, { min: 0, max: 100, step: 5 })).toBe(10);
        expect(snapToStep(11, { min: 0, max: 11, step: 5 })).toBe(10);
    });

    it('no arrastra restos de coma flotante', () => {
        expect(snapToStep(0.1 + 0.2, { min: 0, max: 1, step: 0.1 })).toBe(0.3);
    });

    it('sin máximo y sin existencias', () => {
        expect(snapToStep(5000, { min: 0, max: Infinity, step: 1 })).toBe(5000);
        expect(snapToStep(1, { min: 1, max: 0, step: 1 })).toBe(0);
    });
});
