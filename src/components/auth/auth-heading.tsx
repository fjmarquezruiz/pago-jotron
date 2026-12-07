import { TextLink } from '@/components/ui/link';
import Link from 'next/link';

/** Título y explicación centrados de las pantallas de acceso. */
export function AuthHeading({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <h1 className="w-full text-center text-xl leading-7 font-normal text-foreground">
                {title}
            </h1>
            <p className="w-full text-center text-sm leading-5 text-muted-foreground">{children}</p>
        </div>
    );
}

/** Pie "Volver a iniciar sesión" de las pantallas de recuperación. */
export function BackToLogin() {
    return (
        <p className="flex min-h-6 items-center justify-center gap-1 text-sm leading-5 text-muted-foreground">
            Volver a
            <TextLink asChild>
                <Link href="/auth/login">iniciar sesión</Link>
            </TextLink>
        </p>
    );
}
