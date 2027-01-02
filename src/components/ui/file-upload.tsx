'use client';

import * as React from 'react';
import { File as FileIcon, Upload, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';

/** Propiedades de `FileUpload`. */
export interface FileUploadProps {
    onFiles: (files: File[]) => void;
    /** Tipos admitidos, como en `<input accept>`. */
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    invalid?: boolean;
    /** Texto de ayuda, por ejemplo "PNG o JPG hasta 5 MB". */
    hint?: string;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    id?: string;
    className?: string;
    'aria-describedby'?: string;
    /** Texto principal de la zona (Figma: title). */
    title?: string;
    /** Texto del enlace para elegir archivos (Figma: actionText). */
    actionText?: string;
    /** Subiendo: spinner y "Subiendo archivo…" (Figma: state=loading). */
    loading?: boolean;
    /** Mensaje de error dentro de la zona, en rojo (Figma: state=error). */
    error?: string;
    /** Archivo ya subido: la zona lo muestra en lugar del texto (Figma: state=success). */
    file?: { name: string; size: number };
    /** Quita el archivo subido. Necesario si pasas `file`. */
    onRemove?: () => void;
}

/** Medidas de cada talla (Figma: size): alto, relleno, separación, icono y textos. */
const zoneSizes = {
    xs: {
        zone: 'min-h-dropzone-xs gap-2 p-inset-sm',
        icon: 'size-icon-xs',
        title: 'text-xs',
        text: 'text-xs',
        hint: 'text-xs',
    },
    sm: {
        zone: 'min-h-dropzone-sm gap-4 px-inset-md py-inset-lg',
        icon: 'size-icon-sm',
        title: 'text-sm',
        text: 'text-xs',
        hint: 'text-xs',
    },
    md: {
        zone: 'min-h-dropzone-md gap-2 p-inset-lg',
        icon: 'size-icon-md',
        title: 'text-sm',
        text: 'text-sm',
        hint: 'text-xs',
    },
    lg: {
        zone: 'min-h-dropzone-lg gap-2 p-inset-xl',
        icon: 'size-icon-lg',
        title: 'text-base',
        text: 'text-sm',
        hint: 'text-sm',
    },
} as const;

/**
 * Zona para arrastrar o elegir archivos (Figma: FileUpload). Es un `label` que abre
 * el selector, así funciona con teclado y lector de pantalla además de arrastrando.
 *
 * @example
 * <FileUpload accept="image/*" multiple hint="PNG o JPG hasta 5 MB" onFiles={subir} />
 */
function FileUpload({
    onFiles,
    accept,
    multiple,
    disabled,
    invalid,
    hint,
    size = 'md',
    id,
    className,
    title = 'Arrastra los archivos aquí',
    actionText = 'elígelos en tu equipo',
    loading = false,
    error,
    file,
    onRemove,
    ...aria
}: FileUploadProps) {
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const [dragging, setDragging] = React.useState(false);
    const sizes = zoneSizes[size];
    if (file) {
        return (
            <div
                className={cn(
                    'flex flex-col items-center justify-center rounded-sm border border-input bg-card text-center',
                    sizes.zone,
                    className,
                )}
            >
                <FileIcon aria-hidden="true" className={cn('text-brand', sizes.icon)} />
                <span className={cn('font-medium break-all', sizes.title)}>{file.name}</span>
                <span
                    className={cn('flex items-center gap-gap-xs text-muted-foreground', sizes.text)}
                >
                    {formatBytes(file.size)}
                    {onRemove && (
                        <button
                            type="button"
                            onClick={onRemove}
                            className="cursor-pointer text-link underline underline-offset-4"
                        >
                            Quitar
                        </button>
                    )}
                </span>
            </div>
        );
    }
    const blocked = disabled || loading;
    const hasError = invalid || !!error;
    return (
        <label
            htmlFor={inputId}
            onDragOver={(e) => {
                e.preventDefault();
                if (!blocked) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (!blocked) onFiles(Array.from(e.dataTransfer.files));
            }}
            className={cn(
                'group flex cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed border-input bg-card text-center transition-colors has-focus-visible:border-ring has-focus-visible:ring-1 has-focus-visible:ring-ring',
                sizes.zone,
                !blocked && !hasError && 'hover:border-solid hover:bg-brand-subtle',
                dragging && 'border-solid bg-brand-subtle',
                hasError && 'border-destructive',
                loading && 'cursor-progress',
                disabled && 'cursor-not-allowed bg-muted',
                className,
            )}
        >
            {loading ? (
                <Spinner size="sm" variant="neutral" label="Subiendo archivo" />
            ) : (
                <span
                    aria-hidden="true"
                    className={cn(
                        'flex items-center justify-center rounded-full text-muted-foreground transition-colors',
                        // En sm el icono va dentro de un círculo de 48 px.
                        size === 'sm' && 'size-12',
                        size === 'sm' &&
                            (disabled
                                ? 'border border-border'
                                : hasError
                                  ? 'bg-destructive-subtle'
                                  : 'bg-muted'),
                        hasError && 'text-destructive',
                        disabled && 'text-muted-foreground opacity-40',
                        !blocked &&
                            !hasError &&
                            (size === 'sm'
                                ? 'group-hover:bg-brand group-hover:text-brand-subtle'
                                : 'group-hover:text-brand'),
                        dragging && (size === 'sm' ? 'bg-brand text-brand-subtle' : 'text-brand'),
                    )}
                >
                    <Upload className={sizes.icon} />
                </span>
            )}
            <span className="flex flex-col gap-1">
                <span
                    className={cn(
                        'font-medium',
                        sizes.title,
                        error && 'text-destructive',
                        disabled && 'text-muted-foreground',
                    )}
                    role={error ? 'alert' : undefined}
                    aria-live={loading ? 'polite' : undefined}
                >
                    {loading ? 'Subiendo archivo…' : (error ?? title)}
                </span>
                {!loading && !error && (
                    <span className={cn('text-muted-foreground', sizes.text)}>o {actionText}</span>
                )}
                {hint && <span className={cn('text-muted-foreground', sizes.hint)}>{hint}</span>}
            </span>
            <input
                id={inputId}
                type="file"
                className="sr-only"
                accept={accept}
                multiple={multiple}
                disabled={blocked}
                aria-invalid={invalid || !!error || undefined}
                onChange={(e) => {
                    onFiles(Array.from(e.target.files ?? []));
                    e.target.value = '';
                }}
                {...aria}
            />
        </label>
    );
}

/** Propiedades de `FileItem`. */
export interface FileItemProps {
    name: string;
    /** Tamaño en bytes. */
    size: number;
    status?: 'default' | 'uploading' | 'success' | 'error';
    /** Progreso de 0 a 100 mientras sube. */
    progress?: number;
    error?: string;
    onRemove?: () => void;
    disabled?: boolean;
    className?: string;
}

/** Formatea bytes como KB o MB con coma decimal. */
function formatBytes(bytes: number): string {
    const fmt = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
    return bytes < 1024 * 1024
        ? `${fmt.format(bytes / 1024)} KB`
        : `${fmt.format(bytes / 1024 / 1024)} MB`;
}

/**
 * Fila de un archivo subido (Figma: FileItem): nombre, tamaño, estado, progreso y quitar.
 *
 * @example
 * <FileItem name="etiqueta.png" size={240000} status="uploading" progress={40} onRemove={quitar} />
 */
function FileItem({
    name,
    size,
    status = 'default',
    progress,
    error,
    onRemove,
    disabled = false,
    className,
}: FileItemProps) {
    const statusText = {
        default: undefined,
        uploading: progress === undefined ? 'Subiendo…' : `Subiendo… ${progress} %`,
        success: 'Subido',
        error: error ?? 'No se ha podido subir',
    }[status];
    const statusColor = {
        default: 'text-muted-foreground',
        uploading: 'text-muted-foreground',
        success: 'text-success',
        error: 'text-destructive',
    }[status];
    return (
        <div
            className={cn(
                'flex min-h-control-xl items-center gap-gap-sm rounded-lg border bg-card px-inset-md py-inset-sm transition-colors',
                status === 'error' && 'border-destructive',
                disabled
                    ? 'border-input bg-muted'
                    : cn('hover:bg-accent', status !== 'error' && 'hover:border-input'),
                className,
            )}
        >
            <FileIcon aria-hidden="true" className={cn('size-icon-sm shrink-0', statusColor)} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span
                    className={cn(
                        'truncate text-sm font-medium',
                        disabled && 'text-muted-foreground',
                    )}
                >
                    {name}
                </span>
                <span className="flex gap-gap-xs text-xs">
                    <span className="shrink-0 text-muted-foreground">{formatBytes(size)}</span>
                    {statusText && <span className={statusColor}>{statusText}</span>}
                </span>
                {status === 'uploading' && (
                    <Progress value={progress} size="sm" aria-label={`Subiendo ${name}`} />
                )}
            </div>
            {onRemove && (
                <IconButton
                    aria-label={`Quitar ${name}`}
                    variant="ghost"
                    size="xs"
                    disabled={disabled}
                    onClick={onRemove}
                >
                    <X className="size-icon-2xs text-muted-foreground" />
                </IconButton>
            )}
        </div>
    );
}

export { FileUpload, FileItem };
