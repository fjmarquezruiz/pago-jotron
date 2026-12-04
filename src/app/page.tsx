import { HomeHero } from '@/components/home/home-hero';
import { VisitBanner } from '@/components/home/visit-banner';
import { WineryBlocks } from '@/components/home/winery-blocks';
import { CarouselViewAll } from '@/components/shop/carousel-view-all';
import { CategoryCard } from '@/components/shop/category-card';
import { ProductCard } from '@/components/shop/product-card';
import { ShopCarousel } from '@/components/shop/shop-carousel';
import { SiteFooter } from '@/components/shop/site-footer';
import { catalogResultsHref } from '@/lib/catalog/catalog-url';
import { getBestSellers, getFeaturedProducts, getHomeCollections } from '@/lib/db/queries';
import { collectionImage } from '@/lib/home/collections';

/** Las ventas, el stock y los bloqueos cambian desde el panel: no se cachea. */
export const dynamic = 'force-dynamic';

/** Productos por carrusel. Con 4, un catálogo de 8 llena las dos secciones sin repetir. */
const PRODUCTS_PER_SECTION = 4;

/**
 * Portada (RF11): hero, colecciones por tipología, más vendidos, visita a la bodega, más productos
 * de la tienda y bloques sobre la bodega. Las "Últimas noticias" del diseño llegan con el blog
 * (MVP2). Una sección sin datos no se pinta.
 */
export default async function Home() {
    const [collections, bestSellers] = await Promise.all([
        getHomeCollections(),
        getBestSellers({ limit: PRODUCTS_PER_SECTION }),
    ]);
    const fromShop = await getFeaturedProducts({
        limit: PRODUCTS_PER_SECTION,
        excludeIds: bestSellers.map(({ id }) => id),
    });
    const productSections = [
        { title: 'Más vendidos', items: bestSellers },
        { title: 'Desde nuestra tienda', items: fromShop },
    ].map(({ title, items }) =>
        items.length === 0 ? null : (
            <ShopCarousel key={title} title={title} action={<CarouselViewAll href="/productos" />}>
                {items.map((item) => (
                    <ProductCard key={item.id} product={item} className="h-full w-full" />
                ))}
            </ShopCarousel>
        ),
    );

    return (
        <>
            <main>
                <HomeHero />
                <div className="px-6 py-16 md:px-10 md:py-24 xl:px-6 xl:py-40">
                    <div className="mx-auto flex w-full max-w-9xl flex-col gap-16 md:gap-24 xl:gap-40">
                        {collections.length > 0 && (
                            <ShopCarousel
                                title="Nuestras colecciones"
                                action={<CarouselViewAll href="/productos" />}
                            >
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
                        )}
                        {productSections[0]}
                        <VisitBanner />
                        {productSections[1]}
                        <WineryBlocks />
                    </div>
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
