import { toast } from '@/components/ui/toast';

/**
 * Avisa de que el formulario no se ha guardado y lleva la pantalla al primer campo marcado.
 * Se usa como segundo argumento de `handleSubmit` y cuando la API rechaza un campo.
 *
 * @example
 * handleSubmit(save, notifyInvalidForm)
 */
export function notifyInvalidForm(): void {
    toast.error('No se ha guardado. Revisa los campos marcados.');
    // Los errores se pintan en el siguiente repintado.
    setTimeout(() => {
        const field = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
        field?.scrollIntoView({ block: 'center' });
        field?.focus({ preventScroll: true });
    });
}
