import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/shop/site-header';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { CloudinaryImage } from '@/components/ui/cloudinary-image';
import { FAQ_SECTIONS } from '@/lib/info/faq';
import { INFO_IMAGES } from '@/lib/info/images';

export const metadata: Metadata = { title: 'Preguntas frecuentes' };

/** Preguntas frecuentes (RF11), con envíos y devoluciones como secciones (Figma: faq-page). */
export default function FaqPage() {
    return (
        <>
            <SiteHeader />
            <main className="px-6 py-16 md:px-10 md:py-24 xl:px-6 xl:py-40">
                <div className="mx-auto flex w-full max-w-9xl flex-col gap-24 xl:gap-40">
                    <div className="mx-auto flex w-full max-w-5xl flex-col gap-12">
                        <div className="flex flex-col gap-2 pb-6">
                            <h1 className="font-display text-4xl">Preguntas frecuentes</h1>
                            <p className="max-w-150 text-muted-foreground">
                                Todo lo que necesitas saber sobre nuestros vinos, nuestro proceso y
                                cómo llegan a tu puerta.
                            </p>
                        </div>
                        {FAQ_SECTIONS.map(({ id, title, questions }, index) => (
                            <section key={id} id={id} className="flex scroll-mt-8 flex-col gap-4">
                                <h2 className="pb-3 font-display text-3xl">{title}</h2>
                                <Accordion
                                    type="single"
                                    collapsible
                                    variant="contained"
                                    defaultValue={index === 0 ? questions[0].question : undefined}
                                    className="gap-4"
                                >
                                    {questions.map(({ question, answer }) => (
                                        <AccordionItem key={question} value={question}>
                                            <AccordionTrigger className="p-5 text-lg group-data-[variant=contained]/accordion:px-5">
                                                {question}
                                            </AccordionTrigger>
                                            <AccordionContent className="pt-1 text-base group-data-[variant=contained]/accordion:px-5">
                                                {answer}
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </section>
                        ))}
                    </div>

                    <section className="dark relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-sm px-6 py-16 text-center text-foreground md:px-10">
                        <CloudinaryImage
                            src={`${INFO_IMAGES}/faq-dudas`}
                            alt=""
                            fill
                            sizes="(min-width: 1440px) 1440px, 100vw"
                            className="-z-10 object-cover"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 -z-10 bg-[var(--black-alpha-600)]"
                        />
                        <div className="flex max-w-3xl flex-col gap-4">
                            <h2 className="font-display text-3xl sm:text-4xl">
                                ¿Todavía tienes dudas?
                            </h2>
                            <p>
                                Nuestros sommeliers y equipo de atención al cliente están
                                disponibles de lunes a viernes para ayudarte.
                            </p>
                        </div>
                        <Button asChild size="lg">
                            <Link href="/contacto">Escríbenos</Link>
                        </Button>
                    </section>
                </div>
            </main>
        </>
    );
}
