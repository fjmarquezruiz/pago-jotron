import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { PURCHASE_TERMS } from '@/lib/legal/documents';

export const metadata: Metadata = { title: `${PURCHASE_TERMS.title} | Pago de Jotrón` };

/** Página `/condiciones` (RF11, RNF7): pública y sin verificación de edad. */
export default function TermsPage() {
    return <LegalPage document={PURCHASE_TERMS} />;
}
