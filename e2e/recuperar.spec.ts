import { expect, test } from '@playwright/test';
import { closeDb, newDevice, sql } from './support';

/** Bandeja de Mailpit (docker compose up -d mailpit). */
const MAILPIT = process.env.MAILPIT_URL ?? 'http://localhost:8025';

/** Cuenta propia de la prueba: así no se cambia la contraseña del cliente del seed. */
const EMAIL = `recuperar-${Date.now()}@example.com`;

test.afterAll(async () => {
    // Los enlaces se borran en cascada con la cuenta.
    await sql('DELETE FROM users WHERE email = ?', [EMAIL]);
    await closeDb();
});

/**
 * Repite el envío hasta que se ve su efecto: un clic antes de que React hidrate la página no
 * llega a la API.
 */
async function submit(fill: () => Promise<void>, done: () => Promise<void>): Promise<void> {
    await expect(async () => {
        await fill();
        await done();
    }).toPass({ timeout: 60_000 });
}

test('recupera la contraseña con el enlace del correo, que solo sirve una vez', async ({
    browser,
}) => {
    test.setTimeout(240_000);
    // El cupo de envíos se comparte entre ejecuciones desde la misma IP.
    await sql('DELETE FROM contact_attempts');
    const context = await newDevice(browser);
    const created = await context.request.post('/api/auth/registro', {
        data: {
            email: EMAIL,
            password: 'Antigua123',
            birthDate: '1990-01-01',
            acceptPrivacy: true,
        },
    });
    expect(created.status()).toBe(201);

    const page = await context.newPage();
    await page.goto('/auth/login');
    await page.getByRole('link', { name: '¿Olvidaste tu contraseña?' }).click();
    await expect(page.getByRole('heading', { name: '¿Olvidaste tu contraseña?' })).toBeVisible();
    await submit(
        async () => {
            await page.getByLabel('Correo electrónico').fill(EMAIL);
            await page.getByRole('button', { name: 'Enviar enlace de restablecimiento' }).click();
        },
        () =>
            expect(page.getByRole('heading', { name: 'Revisa tu correo' })).toBeVisible({
                timeout: 10_000,
            }),
    );

    let link = '';
    await expect
        .poll(async () => {
            const search = await context.request.get(`${MAILPIT}/api/v1/search`, {
                params: { query: `to:${EMAIL}` },
            });
            const [message] = (await search.json()).messages;
            if (!message) return '';
            const mail = await context.request.get(`${MAILPIT}/api/v1/message/${message.ID}`);
            link = /\S+\/auth\/restablecer\?token=[\w-]+/.exec((await mail.json()).Text)?.[0] ?? '';
            return link;
        })
        .not.toBe('');

    await page.goto(link);
    await submit(
        async () => {
            await page.getByLabel('Nueva contraseña').fill('Nueva1234');
            await page.getByLabel('Repetir contraseña').fill('Nueva1234');
            await page.getByRole('button', { name: 'Restablecer contraseña' }).click();
        },
        () =>
            expect(page).toHaveURL(/\/auth\/login\?aviso=contrasena-actualizada$/, {
                timeout: 10_000,
            }),
    );
    await expect(
        page.getByText('Contraseña actualizada. Inicia sesión con la nueva.'),
    ).toBeVisible();

    // Y llega el aviso de que la contraseña ha cambiado.
    await expect
        .poll(async () => {
            const search = await context.request.get(`${MAILPIT}/api/v1/search`, {
                params: { query: `to:${EMAIL} subject:"Tu contraseña ha cambiado"` },
            });
            return (await search.json()).messages.length;
        })
        .toBe(1);

    await page.getByLabel('Correo electrónico').fill(EMAIL);
    await page.getByLabel('Contraseña', { exact: true }).fill('Nueva1234');
    await page.locator('form').getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page).not.toHaveURL(/\/auth\/login/);

    await page.goto(link);
    await expect(page.getByRole('heading', { name: 'El enlace ha caducado' })).toBeVisible();
    await page.getByRole('link', { name: 'Pedir un enlace nuevo' }).click();
    await expect(page).toHaveURL(/\/auth\/recuperar$/);
    await context.close();
});
