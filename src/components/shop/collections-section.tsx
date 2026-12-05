import { CarouselViewAll } from '@/components/shop/carousel-view-all';
import { CategoryCard } from '@/components/shop/category-card';
import { ShopCarousel } from '@/components/shop/shop-carousel';
import { catalogResultsHref } from '@/lib/catalog/catalog-url';
import { getHomeCollections } from '@/lib/db/queries';
import { collectionImage } from '@/lib/home/collections';

/**
 * "Nuestras colecciones" (portada y listado): carrusel con una tarjeta por tipología con productos
 * a la venta; cada una lleva al listado filtrado por ella. Sin tipologías no se pinta.
 *
 * @example
 * <CollectionsSection />
 */
export async function CollectionsSection() {
    const collections = await getHomeCollections();
    if (collections.length === 0) return null;

    return (
        <ShopCarousel title="Nuestras colecciones" action={<CarouselViewAll href="/productos" />}>
            {collections.map(({ id, name }) => (
                <CategoryCard
                    key={id}
                    name={name}
                    image={collectionImage(name)}
                    cloudinary
                    href={catalogResultsHref(1, { filters: { tipologia: id } })}
                    className="dark"
                />
            ))}
        </ShopCarousel>
    );
}
