import { describe, expect, it } from 'vitest';
import { CONSENT_VERSION, consentCookie, readConsent } from './consent';

describe('preferencia de cookies', () => {
    it.each([true, false])('lo escrito se vuelve a leer (analíticas: %s)', (analytics) => {
        const [pair] = consentCookie({ analytics }, false).split(';');
        expect(readConsent(`age_verified=1; ${pair}; otra=2`)).toEqual({ analytics });
    });

    it.each([
        '',
        'age_verified=1',
        'cookie_consent=',
        'cookie_consent=si',
        `cookie_consent=${CONSENT_VERSION}.2`,
        `cookie_consent=${CONSENT_VERSION + 1}.1`,
        'xcookie_consent=1.1',
    ])('sin decisión válida con «%s»', (cookies) => {
        expect(readConsent(cookies)).toBeNull();
    });

    it('dura 180 días y solo es Secure con HTTPS', () => {
        const cookie = consentCookie({ analytics: false }, false);
        expect(cookie).toContain('Max-Age=15552000');
        expect(cookie).toContain('SameSite=Lax');
        expect(cookie).not.toContain('Secure');
        expect(consentCookie({ analytics: false }, true)).toContain('; Secure');
    });
});
