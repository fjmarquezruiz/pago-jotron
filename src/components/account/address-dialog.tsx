'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm, type Resolver } from 'react-hook-form';
import { AddressFormFields } from '@/components/shop/address-form';
import { Alert } from '@/components/ui/alert';
import { Button, IconButton } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/toast';
import { X } from 'lucide-react';
import {
    ADDRESS_FORM_DEFAULTS,
    addressToFormValues,
    provinceForPostalCode,
    saveAddressRequest,
    toSaveAddressBody,
    validateAddressForm,
    type AddressFormValues,
} from '@/lib/account/address-form';
import type { UserAddress } from '@/lib/db/queries';
import type { DatosFormValues } from '@/lib/validations/checkout-form';

/** Propiedades de `AddressDialog`. */
interface AddressDialogProps {
    /** `true` mientras el modal está abierto. */
    open: boolean;
    /** Se llama al abrir o cerrar el modal. */
    onOpenChange: (open: boolean) => void;
    /** La dirección que se edita; `null` para una nueva. */
    address: UserAddress | null;
    /** Nombre y apellidos de la cuenta: el destinatario de una dirección nueva (el diseño no lo pide). */
    recipientName: string;
    /**
     * Teléfono de Datos personales: es el que trae una dirección **nueva** (la que se edita
     * conserva el suyo). Se puede cambiar o borrar en el formulario. `null` si la cuenta no tiene.
     */
    defaultPhone?: string | null;
    /** Tipo con el que parte una dirección **nueva**; sin él, el del formulario. */
    defaultType?: AddressFormValues['addressType'];
    /**
     * Si se pasa, al guardar se llama con la dirección creada en lugar de refrescar la página
     * (el checkout la añade a su lista y la deja elegida).
     */
    onSaved?: (address: UserAddress) => void;
    /** Ruta a la que vuelve el inicio de sesión si caduca la sesión al guardar. */
    loginCallbackPath?: string;
}

/** Valida el formulario con las mismas reglas que el API. */
const resolver: Resolver<DatosFormValues> = async (values) => {
    const result = validateAddressForm(values);
    if (result.success) return { values, errors: {} };
    return {
        values: {},
        errors: Object.fromEntries(
            Object.entries(result.errors).map(([field, message]) => [
                field,
                { type: 'validation', message },
            ]),
        ),
    };
};

/**
 * Modal "Nueva dirección" / "Editar dirección" (Figma: account-add-address-modal): 640 px, cabecera
 * con título y cerrar, los campos de `AddressFormFields` en rejilla de 3 columnas y pie con
 * Cancelar y Guardar dirección. Guarda con `POST /api/cuenta/direcciones`; al editar manda
 * `replaces` y la API crea otra dirección y da de baja la anterior. Al guardar refresca la página,
 * o, si hay `onSaved`, entrega la dirección creada (lo usa el checkout).
 *
 * Una dirección nueva parte con el teléfono de Datos personales (`defaultPhone`), que el usuario
 * puede cambiar o borrar.
 *
 * El destinatario no es un campo: al editar se conserva el de la dirección y al crear es
 * `recipientName`.
 *
 * @example
 * <AddressDialog open={open} onOpenChange={setOpen} address={null} recipientName="Juan Moreno" defaultPhone="600123456" />
 */
export function AddressDialog({
    open,
    onOpenChange,
    address,
    recipientName,
    defaultPhone = null,
    defaultType,
    onSaved,
    loginCallbackPath = '/cuenta/direcciones',
}: AddressDialogProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const form = useForm<DatosFormValues>({
        defaultValues: { ...ADDRESS_FORM_DEFAULTS } as DatosFormValues,
        resolver,
    });
    const { handleSubmit, reset, setError, setValue, watch, formState } = form;

    // Cada vez que se abre, el formulario parte de la dirección que se edita o de cero.
    useEffect(() => {
        if (!open) return;
        const values: AddressFormValues = address
            ? addressToFormValues(address)
            : {
                  ...ADDRESS_FORM_DEFAULTS,
                  addressPhone: defaultPhone ?? '',
                  ...(defaultType && { addressType: defaultType }),
              };
        reset(values as DatosFormValues);
        setServerError(null);
    }, [open, address, defaultPhone, defaultType, reset]);

    // La provincia se rellena sola con el código postal mientras no se toque; la API la recalcula.
    const postalCode = watch('postalCode');
    useEffect(() => {
        if (!formState.dirtyFields.province) {
            setValue('province', provinceForPostalCode(postalCode));
        }
    }, [postalCode, formState.dirtyFields.province, setValue]);

    /** Guarda la dirección si pasa la validación. */
    async function onValid(values: DatosFormValues) {
        const result = validateAddressForm(values);
        if (!result.success) return;
        const owner = address?.recipientName ?? recipientName;
        if (!owner) {
            setServerError(
                'Completa tu nombre y apellidos en Datos personales antes de guardar una dirección.',
            );
            return;
        }
        setSaving(true);
        const outcome = await saveAddressRequest(
            toSaveAddressBody(result.address, owner, address?.id),
        );
        setSaving(false);

        if (outcome.kind === 'ok') {
            toast.success(address ? 'Dirección actualizada' : 'Dirección guardada');
            onOpenChange(false);
            if (onSaved && outcome.address) onSaved(outcome.address);
            else router.refresh();
        } else if (outcome.kind === 'unauthorized') {
            router.push(`/auth/login?callbackUrl=${encodeURIComponent(loginCallbackPath)}`);
        } else if (outcome.kind === 'missing') {
            toast.error('Esa dirección ya no existe. Actualizamos la lista.');
            onOpenChange(false);
            router.refresh();
        } else if (outcome.kind === 'invalid' && Object.keys(outcome.errors).length > 0) {
            Object.entries(outcome.errors).forEach(([field, message], index) =>
                setError(field as keyof DatosFormValues, { message }, { shouldFocus: index === 0 }),
            );
        } else {
            setServerError('No se ha podido guardar la dirección. Inténtalo de nuevo.');
        }
    }

    const title = address ? 'Editar dirección' : 'Nueva dirección';
    return (
        <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
            <DialogContent hideClose size="lg">
                <div className="relative flex items-center border-b py-inset-lg pr-16 pl-inset-xl">
                    <DialogTitle className="text-lg leading-7 font-medium">{title}</DialogTitle>
                    <DialogDescription className="sr-only">
                        Los campos con «Opcional» se pueden dejar vacíos; el resto son obligatorios.
                    </DialogDescription>
                    <DialogClose asChild>
                        <IconButton
                            aria-label="Cerrar"
                            variant="ghost"
                            size="sm"
                            className="absolute top-4 right-6"
                        >
                            <X aria-hidden="true" />
                        </IconButton>
                    </DialogClose>
                </div>
                <form noValidate onSubmit={handleSubmit(onValid)} className="flex flex-col">
                    <div className="flex flex-col gap-4 p-inset-xl">
                        {serverError && <Alert type="error">{serverError}</Alert>}
                        <FormProvider {...form}>
                            <AddressFormFields layout="dialog" />
                        </FormProvider>
                    </div>
                    <div className="flex items-center justify-end gap-4 border-t px-inset-xl pt-inset-lg pb-inset-xl">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={saving}
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" loading={saving}>
                            Guardar dirección
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
