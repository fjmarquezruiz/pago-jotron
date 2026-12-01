import { redirect } from 'next/navigation';

/** `/cuenta` no tiene contenido propio: lleva a los pedidos, la primera sección de Mi cuenta. */
export default function AccountPage() {
    redirect('/cuenta/pedidos');
}
