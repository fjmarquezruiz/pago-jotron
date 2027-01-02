import { describe, expect, it } from 'vitest';
import {
    generateResetToken,
    hashResetToken,
    isResetTokenUsable,
    resetTokenExpiry,
} from './reset-token';

const now = new Date('2026-12-07T10:00:00Z');
const fresh = { expiresAt: resetTokenExpiry(now), usedAt: null };
/** Fecha a los minutos indicados desde `now`. */
const minutesLater = (minutes: number) => new Date(now.getTime() + minutes * 60_000);

describe('token de recuperación', () => {
    it('caduca a la hora, escrito en UTC', () => {
        expect(fresh.expiresAt).toBe('2026-12-07 11:00:00');
    });

    it('sirve antes de caducar', () => {
        expect(isResetTokenUsable(fresh, minutesLater(59))).toBe(true);
    });

    it('no sirve caducado', () => {
        expect(isResetTokenUsable(fresh, minutesLater(60))).toBe(false);
    });

    it('no sirve ya usado', () => {
        const used = { ...fresh, usedAt: '2026-12-07 10:05:00' };
        expect(isResetTokenUsable(used, minutesLater(10))).toBe(false);
    });

    it('cada token es distinto y en la BD va su huella', () => {
        const token = generateResetToken();
        expect(token).not.toBe(generateResetToken());
        expect(hashResetToken(token)).toMatch(/^[0-9a-f]{64}$/);
    });
});
