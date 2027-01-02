import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { controlBase } from '@/components/ui/input';

/** Variantes de estilo de `textarea`. */
const textareaVariants = cva(cn(controlBase, 'field-sizing-content resize-y'), {
    variants: {
        size: {
            xs: 'min-h-19 px-inset-sm py-inset-xs text-xs',
            sm: 'min-h-25 px-inset-sm py-inset-xs text-sm',
            md: 'min-h-32.5 px-inset-lg py-inset-sm text-sm',
            lg: 'min-h-39.25 px-inset-xl py-inset-md text-base',
        },
    },
    defaultVariants: { size: 'md' },
});

/** Propiedades de `Textarea`. */
export interface TextareaProps
    extends
        React.TextareaHTMLAttributes<HTMLTextAreaElement>,
        VariantProps<typeof textareaVariants> {}

/**
 * Campo de texto multilínea (Figma: Textarea). Con `forwardRef` para React Hook Form.
 *
 * @example
 * <Textarea rows={4} {...register('mensaje')} />
 */
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, size, ...props }, ref) => (
        <textarea
            ref={ref}
            data-slot="textarea"
            className={cn(textareaVariants({ size }), className)}
            {...props}
        />
    ),
);
Textarea.displayName = 'Textarea';

export { Textarea };
