import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { AGE_VERIFIED_COOKIE } from '@/lib/auth/age';
import { TEST_USER, chooseOption, closeDb, newDevice, signInWithForm, sql } from './support';

/**
 * Entrada a la tienda: verificación de edad y registro (RF2, RNF3) y login (RF1). Lo que se ve se
 * prueba en las páginas y lo que se permite, además, contra la API: RNF3 exige que lo compruebe el
 * servidor. El correo de confirmación del registro está aplazado (MVP3) y no se prueba.
 */

const ADULT_ERROR = 'Tienes que ser mayor de edad (18 años o más) para registrarte';
const ADULT_YEAR = '1990';
/** Diez años: menor sea cual sea el día en que se ejecute. */
const MINOR_YEAR = String(new Date().getFullYear() - 10);

/** Marca de esta ejecución, para que sus cuentas no choquen con las de otra. */
const RUN = Date.now();
/** Correo de prueba único para cada ejecución. */
const email = (name: string) => `e2e-${name}-${RUN}@example.com`;

/** Cuántas cuentas hay con ese correo. */
async function accounts(address: string): Promise<number> {
    const [{ n }] = await sql<{ n: number }>('SELECT COUNT(*) AS n FROM users WHERE email = ?', [
        address,
    ]);
    return Number(n);
}

/** Elige el 1 de enero de `year` en los tres desplegables de fecha de nacimiento. */
async function chooseBirthDate(page: Page, year: string): Promise<void> {
    await chooseOption(page, page.getByRole('combobox', { name: 'Día' }), '1');
    await chooseOption(page, page.getByRole('combobox', { name: 'Mes' }), 'Enero');
    await chooseOption(page, page.getByRole('combobox', { name: 'Año' }), year);
}

/** El valor de la cookie de edad verificada, si el dispositivo la tiene. */
async function ageCookie(context: BrowserContext) {
    return (await context.cookies()).find(({ name }) => name === AGE_VERIFIED_COOKIE);
}

test.afterAll(async () => {
    await sql('DELETE FROM users WHERE email LIKE ?', [`e2e-%-${RUN}@example.com`]);
    await closeDb();
});

test.describe('Verificación de edad (RF2)', () => {
    let context: BrowserContext;
    let page: Page;

    test.beforeEach(async ({ browser }) => {
        context = await newDevice(browser, { ageVerified: false });
        page = await context.newPage();
        await page.goto('/productos');
        await expect(page).toHaveURL(/\/verificar-edad\?callbackUrl=%2Fproductos$/);
    });
    test.afterEach(async () => {
        await context.close();
    });

    test('un menor no pasa: ve el aviso, no recibe la cookie y la API lo rechaza', async () => {
        await chooseBirthDate(page, MINOR_YEAR);
        await page.getByRole('button', { name: 'Entrar al sitio' }).click();

        await expect(page.getByRole('heading', { name: 'Lo sentimos' })).toBeVisible();
        await expect(page.getByText('Vuelve cuando tengas 18 años')).toBeVisible();

        const response = await context.request.post('/api/verificar-edad', {
            data: { birthDate: `${MINOR_YEAR}-01-01` },
        });
        expect(response.status()).toBe(403);
        expect(await ageCookie(context)).toBeUndefined();

        await page.goto('/productos');
        await expect(page).toHaveURL(/\/verificar-edad/);
    });

    test('un adulto entra y la cookie no guarda su fecha de nacimiento', async () => {
        await chooseBirthDate(page, ADULT_YEAR);
        await page.getByRole('button', { name: 'Entrar al sitio' }).click();

        await expect(page).toHaveURL(/\/productos$/);
        expect(await ageCookie(context)).toMatchObject({ value: '1', httpOnly: true });
    });
});

test.describe('Registro (RF2)', () => {
    let context: BrowserContext;
    let page: Page;

    test.beforeEach(async ({ browser }) => {
        context = await newDevice(browser);
        page = await context.newPage();
        await page.goto('/auth/registro');
    });
    test.afterEach(async () => {
        await context.close();
    });

    /** Rellena el formulario; la fecha va primero porque sus desplegables esperan a React. */
    async function fillForm(
        address: string,
        { password = 'Segura123', year = ADULT_YEAR } = {},
    ): Promise<void> {
        await chooseBirthDate(page, year);
        await page.getByLabel('Correo electrónico').fill(address);
        await page.getByLabel('Contraseña', { exact: true }).fill(password);
        await page.getByLabel('Repetir contraseña').fill(password);
        await page.getByRole('checkbox', { name: /He leído y acepto/ }).check();
    }

    /** Envía el formulario de registro. */
    const submit = () => page.getByRole('button', { name: 'Crear cuenta' }).click();

    /** `POST /api/auth/registro` con datos válidos salvo lo que se cambie. */
    const register = (data: Record<string, unknown>) =>
        context.request.post('/api/auth/registro', {
            data: {
                password: 'Segura123',
                birthDate: `${ADULT_YEAR}-01-01`,
                acceptPrivacy: true,
                ...data,
            },
        });

    test('un adulto crea su cuenta y queda con la sesión iniciada', async () => {
        const address = email('adulto');
        await fillForm(address);
        await submit();

        await expect(page).toHaveURL((url) => url.pathname === '/');
        expect(await accounts(address)).toBe(1);
        const session = await (await context.request.get('/api/auth/session')).json();
        expect(session.user.email).toBe(address);
    });

    test('un menor no puede registrarse, ni por el formulario ni por la API', async () => {
        const address = email('menor');
        await fillForm(address, { year: MINOR_YEAR });
        await submit();

        await expect(page.getByText(ADULT_ERROR)).toBeVisible();
        await expect(page).toHaveURL(/\/auth\/registro$/);

        const response = await register({ email: address, birthDate: `${MINOR_YEAR}-01-01` });
        expect(response.status()).toBe(400);
        expect((await response.json()).errors.birthDate).toContain(ADULT_ERROR);
        expect(await accounts(address)).toBe(0);
    });

    test('no admite un correo que ya tiene cuenta', async () => {
        await fillForm(TEST_USER.email);
        await submit();

        await expect(page.getByText('Ya existe una cuenta con ese correo')).toBeVisible();
        expect((await register({ email: TEST_USER.email })).status()).toBe(409);
        expect(await accounts(TEST_USER.email)).toBe(1);
    });

    test('exige 8 caracteres, mayúscula, minúscula y número', async () => {
        const address = email('debil');
        await fillForm(address, { password: 'Abc1234' });
        await submit();

        await expect(
            page.getByText('La contraseña debe tener al menos 8 caracteres'),
        ).toBeVisible();

        for (const [password, message] of [
            ['Abc1234', 'La contraseña debe tener al menos 8 caracteres'],
            ['abcd1234', 'Debe contener al menos una letra mayúscula'],
            ['ABCD1234', 'Debe contener al menos una letra minúscula'],
            ['Abcdefgh', 'Debe contener al menos un número'],
        ]) {
            const response = await register({ email: address, password });
            expect(response.status(), password).toBe(400);
            expect((await response.json()).errors.password, password).toContain(message);
        }
        expect(await accounts(address)).toBe(0);
    });

    test('sin aceptar la privacidad no se puede crear la cuenta', async () => {
        const address = email('privacidad');
        await fillForm(address);
        await page.getByRole('checkbox', { name: /He leído y acepto/ }).uncheck();

        await expect(page.getByRole('button', { name: 'Crear cuenta' })).toBeDisabled();

        const response = await register({ email: address, acceptPrivacy: false });
        expect(response.status()).toBe(400);
        expect((await response.json()).errors.acceptPrivacy).toContain(
            'Debes aceptar la política de privacidad',
        );
        expect(await accounts(address)).toBe(0);
    });
});

test('login: el error con una contraseña errónea y vuelta a la página de origen con la buena', async ({
    browser,
}) => {
    const context = await newDevice(browser);
    const page = await context.newPage();
    await page.goto('/cuenta/pedidos');
    await expect(page).toHaveURL(/\/auth\/login\?callbackUrl=%2Fcuenta%2Fpedidos$/);

    // El clic puede llegar antes de que React esté listo.
    await expect(async () => {
        await page.getByLabel('Correo electrónico').fill(TEST_USER.email);
        await page.getByLabel('Contraseña', { exact: true }).fill('NoEsEsta123');
        await page.locator('form').getByRole('button', { name: 'Iniciar sesión' }).click();
        await expect(page.getByText('Email o contraseña incorrectos')).toBeVisible({
            timeout: 5_000,
        });
    }).toPass({ timeout: 30_000 });
    await expect(page).toHaveURL(/\/auth\/login/);

    await signInWithForm(page);
    await expect(page).toHaveURL(/\/cuenta\/pedidos$/);
    await context.close();
});
