/** Bloque de una sección: un párrafo o una lista. */
export type LegalBlock = string | { list: string[] };

/** Apartado de una página legal. `id` es su ancla en el índice. */
export interface LegalSection {
    id: string;
    title: string;
    blocks: LegalBlock[];
}

/** Texto completo de una página legal. */
export interface LegalDocument {
    path: '/aviso-legal' | '/privacidad' | '/cookies' | '/condiciones';
    /** Nombre en las pestañas y título del navegador. */
    title: string;
    /** Última actualización, `AAAA-MM-DD`. */
    updatedAt: string;
    sections: LegalSection[];
}
