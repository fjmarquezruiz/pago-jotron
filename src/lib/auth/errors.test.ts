import { describe, expect, it } from 'vitest';
import { loginErrorMessage } from './errors';

describe('loginErrorMessage', () => {
    it('avisa de la cuenta desactivada', () => {
        expect(loginErrorMessage('AccountDisabled')).toBe(
            'Tu cuenta está desactivada. Escríbenos para reactivarla.',
        );
    });

    it('cualquier otro error es el genérico', () => {
        expect(loginErrorMessage('CredentialsSignin')).toBe('Email o contraseña incorrectos');
    });
});
