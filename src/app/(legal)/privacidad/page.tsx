import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { PRIVACY_POLICY } from '@/lib/legal/documents';

export const metadata: Metadata = { title: `${PRIVACY_POLICY.title} | Pago de Jotrón` };

/** Página `/privacidad` (RF11, RNF7): pública y sin verificación de edad. */
export default function PrivacyPage() {
    return <LegalPage document={PRIVACY_POLICY} />;
}
