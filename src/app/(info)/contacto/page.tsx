import type { Metadata } from 'next';
import { ContactMessageForm } from '@/components/info/contact-message-form';
import { InfoHero } from '@/components/info/info-hero';
import { WineryMap } from '@/components/info/winery-map';
import { PICKUP_POINT } from '@/lib/pickup';

export const metadata: Metadata = { title: 'Contacto' };

/** Datos de la bodega que se muestran en la página de contacto. */
const { street, locality, phone, email, hours } = PICKUP_POINT;

/** Bloques de información de contacto. */
const DETAILS = [
    { label: 'Dirección', value: `${street}, ${locality}` },
    { label: 'Teléfono', value: phone, href: `tel:${phone.replace(/\s/g, '')}` },
    { label: 'Correo electrónico', value: email, href: `mailto:${email}` },
];

/** "Lun - Vie 10:00 - 18:00" → días y horas, para las dos columnas. */
const SCHEDULE = hours.map((line) => {
    const [, days, time] = /^(.*?) (\d.*|Cerrado)$/.exec(line) ?? [line, line, ''];
    return { days, time };
});

/** Contacto (RF11): formulario, datos de la bodega, horario y mapa (Figma: contact). */
export default function ContactPage() {
    return (
        <main>
            <InfoHero
                title="Contáctanos"
                subtitle="Ya sea una cata privada o una consulta comercial, nuestro equipo en los Montes de Málaga está listo para atenderte."
                image="contacto-hero"
            />
            <div className="px-6 py-16 md:px-10 md:py-24 xl:px-6 xl:py-40">
                <div className="mx-auto flex w-full max-w-9xl flex-col gap-12">
                    <h2 className="font-display text-4xl">Envíanos un mensaje</h2>
                    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <ContactMessageForm />
                        </div>
                        <aside className="flex flex-col gap-8 self-start rounded-sm bg-muted p-6 sm:p-10">
                            <h2 className="text-xl font-medium">Datos de contacto</h2>
                            <dl className="flex flex-col gap-4">
                                {DETAILS.map(({ label, value, href }) => (
                                    <div key={label} className="flex flex-col gap-1">
                                        <dt className="text-sm font-medium text-muted-foreground">
                                            {label}
                                        </dt>
                                        <dd className="text-lg break-words">
                                            {href ? (
                                                <a
                                                    href={href}
                                                    className="inline-flex max-md:min-h-control-lg max-md:items-center"
                                                >
                                                    {value}
                                                </a>
                                            ) : (
                                                value
                                            )}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            <h2 className="text-xl font-medium">Horarios de apertura</h2>
                            <dl className="flex flex-col divide-y">
                                {SCHEDULE.map(({ days, time }) => (
                                    <div
                                        key={days}
                                        className="flex items-center justify-between py-4 font-medium first:pt-0 last:pb-0"
                                    >
                                        <dt className="text-sm text-muted-foreground">{days}</dt>
                                        <dd>{time}</dd>
                                    </div>
                                ))}
                            </dl>
                        </aside>
                    </div>
                </div>
            </div>
            <WineryMap />
        </main>
    );
}
