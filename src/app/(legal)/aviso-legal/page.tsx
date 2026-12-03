import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { LEGAL_NOTICE } from '@/lib/legal/documents';

export const metadata: Metadata = { title: `${LEGAL_NOTICE.title} | Pago de Jotrón` };

/** Página `/aviso-legal` (RF11, RNF7): pública y sin verificación de edad. */
export default function LegalNoticePage() {
    return <LegalPage document={LEGAL_NOTICE} />;
}
