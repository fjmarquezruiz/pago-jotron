import { expect, test } from '@playwright/test';
import { closeDb, newDevice, sql } from './support';

// El límite de envíos cuenta por IP: se parte de cero.
test.beforeEach(async () => {
    await sql('DELETE FROM contact_attempts');
});
test.afterAll(async () => {
    await sql('DELETE FROM contact_attempts');
    await closeDb();
});

test('el formulario de contacto envía el correo (Mailpit)', async ({ browser, request }) => {
    const page = await (await newDevice(browser)).newPage();
    const subject = `Prueba E2E ${Date.now()}`;
    await page.goto('/contacto');
    // Un clic antes de que React hidrate enviaría el formulario sin JavaScript.
    await page.waitForLoadState('networkidle');
    await page.getByLabel('Nombre completo').fill('Juan García');
    await page.getByLabel('Correo electrónico').fill('juan@ejemplo.com');
    await page.getByLabel('Asunto').fill(subject);
    await page.getByLabel('Mensaje').fill('Quiero visitar la bodega.');
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(page.getByText('Mensaje enviado')).toBeVisible({ timeout: 60_000 });

    const mailpit = process.env.MAILPIT_URL ?? 'http://localhost:8025';
    const { messages } = await (
        await request.get(`${mailpit}/api/v1/search`, {
            params: { query: `subject:"${subject}"` },
        })
    ).json();
    expect(messages).toHaveLength(1);
    expect(messages[0].ReplyTo[0].Address).toBe('juan@ejemplo.com');
});

test('a partir del sexto envío en una hora responde 429', async ({ request }) => {
    const data = {
        name: 'Juan',
        email: 'juan@ejemplo.com',
        phone: '',
        subject: 'Límite',
        message: 'Hola',
    };
    for (let i = 0; i < 5; i++) {
        expect((await request.post('/api/contacto', { data })).status()).toBe(200);
    }
    expect((await request.post('/api/contacto', { data })).status()).toBe(429);
});

test('redirecciones y anclas de las preguntas frecuentes', async ({ browser }) => {
    const page = await (await newDevice(browser)).newPage();
    for (const [from, to] of [
        ['/encuentranos', '/contacto'],
        ['/nuestra-historia', '/la-bodega'],
    ]) {
        await page.goto(from);
        await expect(page).toHaveURL(new RegExp(`${to}$`));
    }
    for (const id of ['envios', 'devoluciones']) {
        await page.goto(`/preguntas-frecuentes#${id}`);
        await expect(page.locator(`#${id}`)).toBeInViewport();
    }
});
