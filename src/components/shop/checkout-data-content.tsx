'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm, type FieldErrors, type Resolver } from 'react-hook-form';
import { ArrowRight, MapPin } from 'lucide-react';
import { AddressDialog } from '@/components/account/address-dialog';
import { AddressCardGroup } from '@/components/shop/address-card';
import { CheckoutSection } from '@/components/shop/checkout-section';
import { CheckoutSteps } from '@/components/shop/checkout-steps';
import { CheckoutSummary, type ShippingChoice } from '@/components/shop/checkout-summary';
import { ContactFields } from '@/components/shop/contact-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { EmptyState } from '@/components/ui/empty-state';
import { HelperText } from '@/components/ui/helper-text';
import { Label } from '@/components/ui/label';
import {
    apiFieldErrors,
    contactDefaults,
    contactUnchanged,
    resolveBillingAddressId,
    resolveShippingAddressId,
    resolveShippingTypeId,
    selectionProblems,
} from '@/lib/checkout/datos';
import { needsShippingAddress } from '@/lib/catalog/shipping';
import { formatDeliveryDate, estimatedDeliveryDate } from '@/lib/orders/delivery';
import { quoteOrder, type QuoteLineInput } from '@/lib/orders/quote';
import type { UserAddress } from '@/lib/db/queries';
import type { CheckoutProfile } from '@/lib/validations/checkout-state';
import {
    DATOS_FORM_DEFAULTS,
    validateDatosForm,
    type DatosFormValues,
} from '@/lib/validations/checkout-form';
import { useCheckoutStore } from '@/stores/checkout';

/** Id del `<form>`: el botón del resumen está fuera de él y lo envía con el atributo `form`. */
const FORM_ID = 'checkout-data-form';

/** Campo de `PATCH /api/cuenta/perfil` → campo del formulario. */
const PROFILE_API_FIELDS = {
    name: 'name',
    lastName: 'lastName',
    phone: 'phone',
    idCard: 'idCard',
} as const;

/** Aviso cuando no hay conexión con el servidor. */
const CONNECTION_ERROR =
    'No se ha podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
/** Aviso cuando el formulario tiene errores. */
const VALIDATION_BANNER = 'Corrige los errores de abajo para continuar.';

/** El contacto es lo único que valida el formulario: las direcciones se validan en su modal. */
const resolver: Resolver<DatosFormValues> = async (values) => {
    const result = validateDatosForm(values, { adding: false });
    return result.success
        ? { values, errors: {} }
        : { values: {}, errors: toFieldErrors(result.errors) };
};

/** Pasa el error por campo de `validateDatosForm` al formato de React Hook Form. */
function toFieldErrors(errors: Partial<Record<keyof DatosFormValues, string>>) {
    return Object.fromEntries(
        Object.entries(errors).map(([field, message]) => [field, { type: 'validation', message }]),
    ) as FieldErrors<DatosFormValues>;
}

/** Lleva el foco al primer control de un grupo de tarjetas (radio o, si no hay tarjetas, su botón). */
function focusGroup(id: string) {
    document.getElementById(id)?.querySelector<HTMLElement>('[role="radio"], button')?.focus();
}

/** Lee el cuerpo de una respuesta JSON sin lanzar. */
async function readJson(response: Response): Promise<Record<string, unknown> | null> {
    const body: unknown = await response.json().catch(() => null);
    return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : null;
}

/** Propiedades de `CheckoutDataContent`. */
interface CheckoutDataContentProps {
    /** Datos de contacto de la cuenta (`GET /api/cuenta/perfil`). */
    profile: CheckoutProfile;
    /** Direcciones vigentes de la cuenta. */
    addresses: readonly UserAddress[];
    /** Modalidades de envío activas (`deliveryOptions`). */
    shippingOptions: readonly ShippingChoice[];
    /** Líneas del carrito con el precio y el IVA que da el servidor, para el presupuesto. */
    quoteLines: readonly QuoteLineInput[];
}

/**
 * Contenido de la página "Datos" (Figma: checkout-2-datos, -v2 y -error), ya con todo cargado:
 * pasos, título, formulario (contacto y dirección) y resumen del pedido.
 *
 * - **Contacto**: precargado de la cuenta y editable. Al continuar se guarda con
 *   `PATCH /api/cuenta/perfil` si ha cambiado; un 409 (NIF ya registrado) es un error del campo.
 * - **Direcciones**: la de envío se elige entre las guardadas (`selectShippingAddress`). La casilla
 *   "misma que la de envío" (marcada por defecto) usa la de envío también para facturar; si se
 *   desmarca, se elige entre las de tipo Facturación. La lista de envío solo enseña las de tipo
 *   Envío. "Añadir nueva dirección" abre `AddressDialog` (el modal de Mi cuenta, con Cancelar y
 *   Guardar): al guardar (`POST /api/cuenta/direcciones`) la tarjeta nueva se añade a la lista y
 *   queda elegida según su tipo. Con 0 direcciones guardadas sale un estado vacío (`EmptyState`) con
 *   "Añadir dirección".
 * - **Resumen**: el envío elegido (por defecto el más barato) se guarda en el almacén; el
 *   subtotal y el total salen del presupuesto con los precios del servidor (`quoteOrder`), y la
 *   entrega estimada del plazo máximo de ese envío.
 * - **Errores**: banner "Corrige los errores…" con el paso Datos en rojo, mensaje bajo cada campo
 *   (`aria-invalid`/`aria-describedby` los pone `Field`) y foco en el primer error.
 *
 * - **Recogida en bodega**: la sección pasa a ser "Dirección de facturación" (solo ese tipo, con la
 *   tarjeta de añadir) y no hay entrega estimada.
 *
 * Si todo es válido: guarda el perfil si ha cambiado y va a `/checkout/pago`. Continuar no crea
 * direcciones.
 *
 * @example
 * <CheckoutDataContent profile={profile} addresses={addresses} shippingOptions={options} quoteLines={lines} />
 */
export function CheckoutDataContent({
    profile,
    addresses,
    shippingOptions,
    quoteLines,
}: CheckoutDataContentProps) {
    const router = useRouter();

    const storedShippingType = useCheckoutStore((state) => state.shippingTypeId);
    const storedShippingAddress = useCheckoutStore((state) => state.shippingAddressId);
    const billingSame = useCheckoutStore((state) => state.billingSameAsShipping);
    const storedBillingAddress = useCheckoutStore((state) => state.billingAddressId);
    const setShippingType = useCheckoutStore((state) => state.setShippingType);
    const selectShippingAddress = useCheckoutStore((state) => state.selectShippingAddress);
    const setBillingSame = useCheckoutStore((state) => state.setBillingSame);
    const selectBillingAddress = useCheckoutStore((state) => state.selectBillingAddress);

    // Las direcciones creadas en el modal aún no están en `addresses` (se recargan al volver a
    // Datos): se guardan aparte y se suman. Sin contarlas, el saneado de abajo borraría la elección
    // y Pago devolvería al cliente a Datos.
    const [created, setCreated] = useState<UserAddress[]>([]);
    const allAddresses = [
        ...addresses,
        ...created.filter(({ id }) => !addresses.some((address) => address.id === id)),
    ];
    // Lo que se enseña sale de lo guardado ya saneado (existe, es del tipo que toca): así no hay un
    // primer pintado con una elección que desaparece. El efecto lo escribe de vuelta en el almacén.
    const shippingTypeId = resolveShippingTypeId(shippingOptions, storedShippingType);
    const shippingAddressId = resolveShippingAddressId(allAddresses, storedShippingAddress);
    const billingAddressId = resolveBillingAddressId(allAddresses, storedBillingAddress);
    const shippingOption = shippingOptions.find((option) => option.id === shippingTypeId);
    // Con recogida no hay envío y la facturación se elige siempre; la casilla guardada no se toca.
    const needsShipping = needsShippingAddress(shippingOption);
    const sameBilling = needsShipping && billingSame;
    useEffect(() => {
        if (shippingTypeId !== storedShippingType) setShippingType(shippingTypeId);
        if (shippingAddressId !== storedShippingAddress) selectShippingAddress(shippingAddressId);
        // La de facturación solo cuenta con la casilla desmarcada: marcada se deja como está.
        if (!sameBilling && billingAddressId !== storedBillingAddress)
            selectBillingAddress(billingAddressId);
    }, [
        shippingTypeId,
        shippingAddressId,
        billingAddressId,
        sameBilling,
        storedShippingType,
        storedShippingAddress,
        storedBillingAddress,
        setShippingType,
        selectShippingAddress,
        selectBillingAddress,
    ]);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [attempted, setAttempted] = useState(false);
    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    // El perfil guardado hasta ahora: si el usuario vuelve a intentarlo tras un fallo posterior,
    // no se repite el PATCH.
    const savedProfile = useRef(profile);

    const form = useForm<DatosFormValues>({
        defaultValues: contactDefaults(profile, DATOS_FORM_DEFAULTS),
        resolver,
    });
    const {
        handleSubmit,
        setError,
        formState: { errors },
    } = form;

    const problems = selectionProblems({
        addresses: allAddresses,
        shippingTypeId,
        hasShippingOptions: shippingOptions.length > 0,
        shippingAddressId,
        needsShippingAddress: needsShipping,
        billingSameAsShipping: billingSame,
        billingAddressId,
    });
    const shownProblems = attempted ? problems : {};
    const hasErrors =
        attempted && (Object.keys(errors).length > 0 || Object.keys(problems).length > 0);
    const bannerTitle = serverError ?? (hasErrors ? VALIDATION_BANNER : null);

    const quote = useMemo(
        () => quoteOrder(quoteLines, shippingOption?.cost ?? '0'),
        [quoteLines, shippingOption],
    );
    const deliveryDays = shippingOption?.maxDeliveryDays ?? shippingOption?.minDeliveryDays ?? null;
    const estimatedDelivery =
        deliveryDays === null
            ? null
            : formatDeliveryDate(estimatedDeliveryDate(new Date(), deliveryDays));

    const shippingAddresses = allAddresses.filter((address) => address.addressType === 'Envío');
    const billingAddresses = allAddresses.filter(
        (address) => address.addressType === 'Facturación',
    );

    /** Una dirección recién guardada en el modal: entra en la lista y queda elegida según su tipo. */
    function onAddressSaved(address: UserAddress) {
        setCreated((current) => [...current, address]);
        if (address.addressType === 'Facturación') {
            // Es de facturación: se usa para facturar, y la casilla "misma" ya no aplica.
            if (needsShipping) setBillingSame(false);
            selectBillingAddress(address.id);
        } else {
            selectShippingAddress(address.id);
        }
    }

    /** Guarda el perfil si ha cambiado. `false` si hay que parar (el error ya está pintado). */
    async function saveProfile(contact: Parameters<typeof contactUnchanged>[1]): Promise<boolean> {
        if (contactUnchanged(savedProfile.current, contact)) return true;
        const response = await fetch('/api/cuenta/perfil', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contact),
        });
        if (response.ok) {
            savedProfile.current = { ...savedProfile.current, ...contact };
            return true;
        }
        const body = await readJson(response);
        if (response.status === 401) {
            router.push('/auth/login?callbackUrl=%2Fcheckout');
        } else if (response.status === 409) {
            setError(
                'idCard',
                { message: 'Ese NIF ya está registrado en otra cuenta' },
                { shouldFocus: true },
            );
        } else {
            const fieldErrors = apiFieldErrors(body?.errors, PROFILE_API_FIELDS);
            const entries = Object.entries(fieldErrors);
            if (response.status === 400 && entries.length > 0) {
                entries.forEach(([field, message], index) =>
                    setError(
                        field as keyof DatosFormValues,
                        { message },
                        { shouldFocus: index === 0 },
                    ),
                );
            } else {
                setServerError(
                    'No se han podido guardar tus datos de contacto. Inténtalo de nuevo.',
                );
            }
        }
        return false;
    }

    /** Continúa al pago si todo está correcto. */
    async function onValid(values: DatosFormValues) {
        if (Object.keys(problems).length > 0) {
            // Los campos están bien pero falta elegir algo: el foco va a lo primero que falta.
            if (problems.shippingAddress) focusGroup('checkout-shipping-addresses');
            else if (problems.billingAddress) focusGroup('checkout-billing-addresses');
            else if (shippingOptions[0])
                // Los radios del selector de envío son de `CheckoutSummary`: `checkout-shipping-{id}`.
                document.getElementById(`checkout-shipping-${shippingOptions[0].id}`)?.focus();
            return;
        }
        const result = validateDatosForm(values, { adding: false });
        if (!result.success) return;

        setSaving(true);
        let navigating = false;
        try {
            if (!(await saveProfile(result.contact))) return;
            if (sameBilling) {
                // La facturación es la dirección de envío: no se guarda otra distinta.
                selectBillingAddress(null);
            }
            navigating = true;
            router.push('/checkout/pago');
        } catch {
            setServerError(CONNECTION_ERROR);
        } finally {
            // Si se navega, el botón sigue ocupado hasta que cambie la página.
            if (!navigating) setSaving(false);
        }
    }

    /** Envía el formulario evitando dobles envíos. */
    function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        if (saving) {
            event.preventDefault();
            return;
        }
        setAttempted(true);
        setServerError(null);
        return handleSubmit(onValid)(event);
    }

    return (
        <div className="flex flex-col gap-12">
            <CheckoutSteps current={1} errorStep={bannerTitle ? 1 : undefined} />
            <div className="flex min-h-12 items-baseline gap-4">
                <h1 className="font-display text-4xl">Datos</h1>
                <p className="text-base text-muted-foreground">(Contacto y envío)</p>
            </div>
            <div className="grid gap-x-16 gap-y-12 xl:grid-cols-3">
                <FormProvider {...form}>
                    <form
                        id={FORM_ID}
                        noValidate
                        onSubmit={onSubmit}
                        className="flex min-w-0 flex-col gap-12 xl:col-span-2"
                    >
                        {bannerTitle && <Alert type="error" size="md" title={bannerTitle} />}

                        <CheckoutSection title="Información de contacto">
                            <ContactFields email={profile.email} />
                        </CheckoutSection>

                        <CheckoutSection
                            title={
                                needsShipping ? 'Dirección de envío' : 'Dirección de facturación'
                            }
                        >
                            {needsShipping && (
                                <>
                                    <div className="flex min-h-6 items-center gap-2.5">
                                        <Checkbox
                                            size="lg"
                                            id="checkout-billing-same"
                                            checked={billingSame}
                                            onCheckedChange={(checked) =>
                                                setBillingSame(checked === true)
                                            }
                                        />
                                        <Label
                                            htmlFor="checkout-billing-same"
                                            tone="control"
                                            className="text-sm font-medium max-md:min-h-control-lg"
                                        >
                                            La dirección de facturación es la misma que la de envío
                                        </Label>
                                    </div>

                                    <div
                                        id="checkout-shipping-addresses"
                                        className="flex flex-col gap-4"
                                    >
                                        {allAddresses.length === 0 ? (
                                            <EmptyState
                                                icon={<MapPin />}
                                                title="Aún no tienes direcciones guardadas"
                                                description="Añade una dirección para continuar con tu compra."
                                                // Dentro de la sección: sin el alto de 640 px de la página entera.
                                                className="min-h-0 py-12"
                                                action={
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => setDialogOpen(true)}
                                                    >
                                                        Añadir dirección
                                                    </Button>
                                                }
                                            />
                                        ) : (
                                            <AddressCardGroup
                                                aria-label="Dirección de envío"
                                                addresses={shippingAddresses}
                                                value={shippingAddressId}
                                                onValueChange={selectShippingAddress}
                                                onAdd={() => setDialogOpen(true)}
                                            />
                                        )}
                                        {shownProblems.shippingAddress && (
                                            <HelperText
                                                type="error"
                                                size="md"
                                                showIcon
                                                role="alert"
                                            >
                                                {shownProblems.shippingAddress}
                                            </HelperText>
                                        )}
                                    </div>
                                </>
                            )}

                            {!sameBilling && (
                                <div
                                    id="checkout-billing-addresses"
                                    className="flex flex-col gap-4"
                                >
                                    {needsShipping && (
                                        <p
                                            id="checkout-billing-label"
                                            className="text-sm font-medium text-muted-foreground"
                                        >
                                            Dirección de facturación
                                        </p>
                                    )}
                                    {(billingAddresses.length > 0 || !needsShipping) && (
                                        <AddressCardGroup
                                            aria-label="Dirección de facturación"
                                            addresses={billingAddresses}
                                            value={billingAddressId}
                                            onValueChange={selectBillingAddress}
                                            onAdd={
                                                needsShipping
                                                    ? undefined
                                                    : () => setDialogOpen(true)
                                            }
                                        />
                                    )}
                                    {shownProblems.billingAddress ? (
                                        <HelperText type="error" size="md" showIcon role="alert">
                                            {shownProblems.billingAddress}
                                        </HelperText>
                                    ) : (
                                        billingAddresses.length === 0 && (
                                            <HelperText size="md">
                                                No tienes ninguna dirección de facturación. Añade
                                                una nueva con el tipo «Facturación».
                                            </HelperText>
                                        )
                                    )}
                                </div>
                            )}
                        </CheckoutSection>
                    </form>
                </FormProvider>

                <CheckoutSummary
                    quote={quote}
                    shippingOptions={shippingOptions}
                    shippingTypeId={shippingTypeId}
                    onShippingChange={setShippingType}
                    estimatedDelivery={estimatedDelivery}
                    note={
                        shownProblems.shippingType && (
                            <HelperText type="error" size="md" showIcon role="alert">
                                {shownProblems.shippingType}
                            </HelperText>
                        )
                    }
                    cta={
                        <Button
                            type="submit"
                            form={FORM_ID}
                            variant="brand"
                            size="lg"
                            className="w-full"
                            loading={saving}
                        >
                            Continuar pago
                            <ArrowRight aria-hidden="true" />
                        </Button>
                    }
                />
            </div>

            {/* Fuera del `<form>`: el modal lleva el suyo y los eventos de un portal suben por React. */}
            <AddressDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                address={null}
                recipientName={`${profile.name} ${profile.lastName}`.trim()}
                defaultPhone={profile.phone}
                defaultType={needsShipping ? undefined : 'Facturación'}
                onSaved={onAddressSaved}
                loginCallbackPath="/checkout"
            />
        </div>
    );
}
