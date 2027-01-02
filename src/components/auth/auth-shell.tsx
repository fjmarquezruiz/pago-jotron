import Image from 'next/image';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { AUTH_IMAGES } from '@/lib/images';

/** Propiedades de `AuthShell`. */
export interface AuthShellProps {
    /** Imagen del panel izquierdo: nombre en Cloudinary, dentro de `pago-jotron/auth` (por ejemplo `login-bg`). */
    image: string;
    /** Línea corta bajo el logo, como en las pantallas de recuperación. */
    divider?: boolean;
    /** Contenido del panel derecho, bajo el logo. */
    children: React.ReactNode;
}

/**
 * Estructura común de las pantallas de acceso (Figma: panel de imagen + panel de contenido):
 * imagen con degradado a la izquierda (solo desde `md`) y, a la derecha, el logo con el contenido debajo.
 *
 * @example
 * <AuthShell image="login-bg">
 *     <h1>Te damos la bienvenida</h1>
 * </AuthShell>
 */
export function AuthShell({ image, divider, children }: AuthShellProps) {
    return (
        <main className="flex min-h-screen w-full items-stretch bg-background">
            <div className="relative hidden min-w-px flex-1 p-2 md:flex">
                <div className="relative w-full overflow-hidden rounded">
                    <CloudinaryImage
                        src={`${AUTH_IMAGES}/${image}`}
                        alt=""
                        fill
                        priority
                        sizes="50vw"
                        className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-l from-transparent to-(--black-alpha-400)" />
                </div>
            </div>

            <section className="flex min-w-px flex-1 flex-col items-center justify-center bg-background p-6 md:p-14">
                <div className="flex w-full max-w-md flex-col items-center gap-12">
                    <Image
                        src="/images/auth/logo-pago-de-jotron.svg"
                        alt="Pago de Jotrón"
                        width={230}
                        height={32}
                        priority
                        className="h-8 w-57.5"
                    />
                    {divider && <div className="h-0.5 w-20 shrink-0 bg-muted" />}
                    {children}
                </div>
            </section>
        </main>
    );
}
