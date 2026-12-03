import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { COOKIE_POLICY } from '@/lib/legal/documents';

export const metadata: Metadata = { title: `${COOKIE_POLICY.title} | Pago de Jotrón` };

/** Página `/cookies` (RF11, RNF7): pública y sin verificación de edad. */
export default function CookiePolicyPage() {
    return <LegalPage document={COOKIE_POLICY} />;
}
